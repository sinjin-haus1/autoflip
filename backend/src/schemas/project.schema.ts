import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum ProjectStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Project extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop()
  beforeImage: string;

  @Prop()
  afterImage: string;

  @Prop()
  businessName?: string;

  @Prop()
  service?: string;

  @Prop({ enum: ProjectStatus, default: ProjectStatus.PENDING })
  status: ProjectStatus;

  @Prop()
  videoUrl: string;

  @Prop()
  caption?: string;

  @Prop()
  durationSeconds?: number;

  createdAt: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
