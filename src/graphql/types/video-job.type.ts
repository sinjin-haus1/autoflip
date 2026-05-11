import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum VideoJobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

registerEnumType(VideoJobStatus, { name: 'VideoJobStatus' });

@ObjectType()
export class VideoJobType {
  @Field(() => ID)
  _id: string;

  @Field()
  projectId: string;

  @Field()
  type: string;

  @Field(() => VideoJobStatus)
  status: VideoJobStatus;

  @Field({ nullable: true })
  url?: string;

  @Field()
  createdAt: Date;
}