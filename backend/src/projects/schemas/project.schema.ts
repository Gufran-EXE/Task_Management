import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Priority, Status } from '../../common/enums';

export type ProjectDocument = HydratedDocument<Project>;

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ type: String, enum: Priority, default: Priority.NONE })
  priority: Priority;

  @Prop({ type: String, enum: Status, default: Status.TODO })
  status: Status;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  lead?: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  members: Types.ObjectId[];

  @Prop()
  dueDate?: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
