import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AddCommentDto } from './dto/add-comment.dto';
import { AddSubtaskDto } from './dto/add-subtask.dto';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<TaskDocument> {
    const task = new this.taskModel({
      ...createTaskDto,
      reporter: new Types.ObjectId(userId),
      assignees: createTaskDto.assignees?.map((id) => new Types.ObjectId(id)) ?? [],
    });
    return (await task.save()).populate(['assignees', 'reporter']);
  }

  async findAll(query: {
    status?: string;
    priority?: string;
    projectId?: string;
    search?: string;
  }): Promise<TaskDocument[]> {
    const filter: Record<string, any> = {};

    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.projectId) filter.projectId = new Types.ObjectId(query.projectId);
    if (query.search) filter.title = { $regex: query.search, $options: 'i' };

    return this.taskModel
      .find(filter)
      .populate('assignees', '-password')
      .populate('reporter', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(id)
      .populate('assignees', '-password')
      .populate('reporter', '-password')
      .populate('comments.author', '-password')
      .exec();
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<TaskDocument> {
    const updates: Record<string, any> = { ...updateTaskDto };
    if (updateTaskDto.assignees) {
      updates.assignees = updateTaskDto.assignees.map((aid) => new Types.ObjectId(aid));
    }

    const task = await this.taskModel
      .findByIdAndUpdate(id, updates, { new: true })
      .populate('assignees', '-password')
      .populate('reporter', '-password')
      .exec();
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async remove(id: string): Promise<void> {
    const result = await this.taskModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Task not found');
  }

  async addComment(taskId: string, dto: AddCommentDto, userId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) throw new NotFoundException('Task not found');

    task.comments.push({
      author: new Types.ObjectId(userId),
      content: dto.content,
      createdAt: new Date(),
      replies: [],
    } as any);

    await task.save();
    return task.populate('comments.author', '-password');
  }

  async addSubtask(taskId: string, dto: AddSubtaskDto): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) throw new NotFoundException('Task not found');

    task.subtasks.push({
      title: dto.title,
      status: dto.status,
      priority: dto.priority,
      assignees: dto.assignees?.map((id) => new Types.ObjectId(id)) ?? [],
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    } as any);

    return task.save();
  }
}
