import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum VideoJobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class VideoJob extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true })
  projectId: Types.ObjectId;

  @Prop({ required: true })
  type: string;

  @Prop({ enum: VideoJobStatus, default: VideoJobStatus.PENDING })
  status: VideoJobStatus;

  @Prop()
  url: string;

  @Prop()
  caption?: string;

  @Prop()
  durationSeconds?: number;

  @Prop()
  error?: string;

  @Prop({ default: false })
  published: boolean;

  @Prop()
  publishedPlatform?: string;

  createdAt: Date;
}

export const VideoJobSchema = SchemaFactory.createForClass(VideoJob);
