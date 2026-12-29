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
    @Args('userId', { type: () => ID, nullable: true }) userId?: string,
  ): Promise<ProjectType[]> {
    const filter = userId ? { userId: new Types.ObjectId(userId) } : {};
    const projects = await this.projectModel.find(filter).sort({ createdAt: -1 }).limit(100);
    return projects.map((project) => this.toType(project));
  }

  @Query(() => ProjectType, { nullable: true })
  async project(@Args('id', { type: () => ID }) id: string): Promise<ProjectType | null> {
    const project = await this.projectModel.findById(id);
    return project ? this.toType(project) : null;
  }

  @Mutation(() => ProjectType)
  async createProject(
    @Args('input') input: CreateProjectInput,
  ): Promise<ProjectType> {
    const project = await new this.projectModel({
      userId: new Types.ObjectId(input.userId),
      beforeImage: input.beforeImage,
      afterImage: input.afterImage,
      businessName: input.businessName,
      service: input.service,
      status: ProjectStatus.PENDING,
    }).save();
    return this.toType(project);
  }

  @Mutation(() => ProjectType)
  async updateProjectStatus(
    @Args('projectId', { type: () => ID }) projectId: string,
    @Args('status', { type: () => GqlProjectStatus }) status: ProjectStatus,
    @Args('videoUrl', { nullable: true }) videoUrl?: string,
  ): Promise<ProjectType> {
    const update: Record<string, unknown> = { status };
    if (videoUrl) update.videoUrl = videoUrl;
    const project = await this.projectModel.findByIdAndUpdate(projectId, update, { new: true });
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }
    return this.toType(project);
  }

  @Mutation(() => Boolean)
  async deleteProject(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    const result = await this.projectModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  private toType(project: Project & { _id: Types.ObjectId }): ProjectType {
    return {
      _id: project._id.toString(),
      userId: project.userId.toString(),
      beforeImage: project.beforeImage,
      afterImage: project.afterImage,
      businessName: project.businessName,
      service: project.service,
      status: project.status,
      videoUrl: project.videoUrl,
      caption: project.caption,
      durationSeconds: project.durationSeconds,
      createdAt: project.createdAt,
    };
  }
}
