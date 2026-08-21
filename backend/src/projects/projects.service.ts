import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
  ) {}

  async create(dto: CreateProjectDto): Promise<ProjectDocument> {
    const project = new this.projectModel({
      ...dto,
      lead: dto.lead ? new Types.ObjectId(dto.lead) : undefined,
      members: dto.members?.map((id) => new Types.ObjectId(id)) ?? [],
    });
    return (await project.save()).populate(['lead', 'members']);
  }

  async findAll(): Promise<ProjectDocument[]> {
    return this.projectModel
      .find()
      .populate('lead', '-password')
      .populate('members', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ProjectDocument> {
    const project = await this.projectModel
      .findById(id)
      .populate('lead', '-password')
      .populate('members', '-password')
      .exec();
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectDocument> {
    const updates: Record<string, any> = { ...dto };
    if (dto.lead) updates.lead = new Types.ObjectId(dto.lead);
    if (dto.members) updates.members = dto.members.map((m) => new Types.ObjectId(m));

    const project = await this.projectModel
      .findByIdAndUpdate(id, updates, { new: true })
      .populate('lead', '-password')
      .populate('members', '-password')
      .exec();
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async remove(id: string): Promise<void> {
    const result = await this.projectModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Project not found');
  }
}
