import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectStatus } from '../../schemas/project.schema';
import { ProjectType, ProjectStatus as GqlProjectStatus } from '../types/project.type';
import { CreateProjectInput } from '../types/project.input';

@Injectable()
@Resolver(() => ProjectType)
export class ProjectResolver {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
  ) {}

  @Query(() => [ProjectType])
  async projects(
    @Args('userId', { type: () => ID }) userId: string,
  ): Promise<ProjectType[]> {
    return this.projectModel.find({ userId: new Types.ObjectId(userId) });
  }

  @Mutation(() => ProjectType)
  async createProject(
    @Args('input') input: CreateProjectInput,
  ): Promise<Project> {
    const project = new this.projectModel({
      userId: new Types.ObjectId(input.userId),
      beforeImage: input.beforeImage,
      afterImage: input.afterImage,
      status: ProjectStatus.PENDING,
    });
    return project.save();
  }

  @Mutation(() => ProjectType)
  async updateProjectStatus(
    @Args('projectId', { type: () => ID }) projectId: string,
    @Args('status', { type: () => GqlProjectStatus }) status: ProjectStatus,
    @Args('videoUrl', { nullable: true }) videoUrl?: string,
  ): Promise<Project> {
    const update: Record<string, unknown> = { status };
    if (videoUrl) update.videoUrl = videoUrl;
    return this.projectModel.findByIdAndUpdate(projectId, update, { new: true });
  }
}