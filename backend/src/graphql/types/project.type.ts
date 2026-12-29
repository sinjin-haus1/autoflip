import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum ProjectStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

registerEnumType(ProjectStatus, { name: 'ProjectStatus' });

@ObjectType()
export class ProjectType {
  @Field(() => ID)
  _id: string;

  @Field()
  userId: string;

  @Field({ nullable: true })
  beforeImage?: string;

  @Field({ nullable: true })
  afterImage?: string;

  @Field(() => ProjectStatus)
  status: ProjectStatus;

  @Field({ nullable: true })
  videoUrl?: string;

  @Field()
  createdAt: Date;
}