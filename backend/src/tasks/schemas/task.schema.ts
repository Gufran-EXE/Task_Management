import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Priority, Status } from '../../common/enums';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ _id: true })
class Label {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) color: string;
}

@Schema({ _id: true })
class CommentReply {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) author: Types.ObjectId;
  @Prop({ required: true }) content: string;
  @Prop({ default: Date.now }) createdAt: Date;
}

@Schema({ _id: true })
class Comment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) author: Types.ObjectId;
  @Prop({ required: true }) content: string;
  @Prop({ default: Date.now }) createdAt: Date;
  @Prop({ type: [CommentReply], default: [] }) replies: CommentReply[];
}

@Schema({ _id: true })
class SubTask {
  @Prop({ required: true }) title: string;
  @Prop({ type: String, enum: Status, default: Status.TODO }) status: Status;
  @Prop({ type: String, enum: Priority, default: Priority.NONE }) priority: Priority;
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] }) assignees: Types.ObjectId[];
  @Prop() dueDate?: Date;
}

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ type: String, enum: Status, default: Status.TODO })
  status: Status;

  @Prop({ type: String, enum: Priority, default: Priority.NONE })
  priority: Priority;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  assignees: Types.ObjectId[];

  @Prop()
  dueDate?: Date;

  @Prop()
  startDate?: Date;

  @Prop({ type: [Label], default: [] })
  labels: Label[];

  @Prop({ type: [SubTask], default: [] })
  subtasks: SubTask[];

  @Prop({ type: [Comment], default: [] })
  comments: Comment[];

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reporter?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  teams: string[];

  @Prop({ type: Types.ObjectId, ref: 'Project' })
  projectId?: Types.ObjectId;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
