import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { VideoJob, VideoJobStatus } from '../../schemas/video-job.schema';
import { Project, ProjectStatus } from '../../schemas/project.schema';
import { VideoJobType } from '../types/video-job.type';
import { PublishResultType, SocialPlatform } from '../types/publish-result.type';
import { PublishVideoInput } from '../types/publish-video.input';
import { VideoGeneratorService } from '../../video/video-generator.service';
import { SocialService, SocialPlatform as ServicePlatform } from '../../social/social.service';

@Resolver(() => VideoJobType)
export class VideoJobResolver {
  constructor(
    @InjectModel(VideoJob.name) private readonly videoJobModel: Model<VideoJob>,
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
    private readonly videoGenerator: VideoGeneratorService,
    private readonly socialService: SocialService,
  ) {}

  @Query(() => [VideoJobType])
  async videoJobs(
    @Args('projectId', { type: () => ID, nullable: true }) projectId?: string,
  ): Promise<VideoJobType[]> {
    const filter = projectId ? { projectId: new Types.ObjectId(projectId) } : {};
    const jobs = await this.videoJobModel.find(filter).sort({ createdAt: -1 }).limit(50);
    return jobs.map((job) => this.toType(job));
  }

  @Query(() => VideoJobType, { nullable: true })
  async videoJob(@Args('id', { type: () => ID }) id: string): Promise<VideoJobType | null> {
    const job = await this.videoJobModel.findById(id);
    return job ? this.toType(job) : null;
  }

  @Mutation(() => VideoJobType)
  async createVideoJob(
    @Args('projectId', { type: () => ID }) projectId: string,
    @Args('type', { nullable: true }) type?: string,
  ): Promise<VideoJobType> {
    const job = await new this.videoJobModel({
      projectId: new Types.ObjectId(projectId),
      type: type || 'before-after-transition',
      status: VideoJobStatus.PENDING,
    }).save();
    return this.toType(job);
  }

  /** Runs the full generation pipeline for a project and stores the result. */
  @Mutation(() => VideoJobType)
  async generateVideo(
    @Args('projectId', { type: () => ID }) projectId: string,
    @Args('voiceoverEnabled', { nullable: true }) voiceoverEnabled?: boolean,
  ): Promise<VideoJobType> {
    const project = await this.projectModel.findById(projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }
    if (!project.beforeImage || !project.afterImage) {
      throw new Error('Project needs both a before and an after image');
    }

    const job = await new this.videoJobModel({
      projectId: project._id,
      type: 'before-after-transition',
      status: VideoJobStatus.PROCESSING,
    }).save();

    await this.projectModel.findByIdAndUpdate(projectId, { status: ProjectStatus.PROCESSING });

    try {
      const result = await this.videoGenerator.generate({
        beforeImageUrl: project.beforeImage,
        afterImageUrl: project.afterImage,
        businessName: project.businessName,
        service: project.service,
        voiceoverEnabled,
      });

      job.status = VideoJobStatus.COMPLETED;
      job.url = result.videoUrl;
      job.caption = result.caption;
      job.durationSeconds = result.durationSeconds;
      await job.save();

      await this.projectModel.findByIdAndUpdate(projectId, {
        status: ProjectStatus.COMPLETED,
        videoUrl: result.videoUrl,
        caption: result.caption,
        durationSeconds: result.durationSeconds,
      });

      return this.toType(job);
    } catch (error) {
      job.status = VideoJobStatus.FAILED;
      job.error = (error as Error).message;
      await job.save();
      await this.projectModel.findByIdAndUpdate(projectId, { status: ProjectStatus.FAILED });
      throw error;
    }
  }

  @Mutation(() => PublishResultType)
  async publishVideo(@Args('input') input: PublishVideoInput): Promise<PublishResultType> {
    const job = await this.videoJobModel.findById(input.videoJobId);
    if (!job) {
      throw new Error(`Video job ${input.videoJobId} not found`);
    }

    const videoUrl = input.videoUrl || job.url;
    if (!videoUrl) {
      throw new Error('Video job has no rendered video to publish');
    }

    const result = await this.socialService.publish({
      platform: input.platform as unknown as ServicePlatform,
      videoUrl,
      caption: input.caption || job.caption || 'Before vs after detailing transformation',
    });

    if (result.published) {
      job.published = true;
      job.publishedPlatform = result.platform;
      await job.save();
    }

    return {
      platform: result.platform as unknown as SocialPlatform,
      published: result.published,
      remoteId: result.remoteId,
      url: result.url,
      message: result.message,
    };
  }

  private toType(job: VideoJob & { _id: Types.ObjectId }): VideoJobType {
    return {
      _id: job._id.toString(),
      projectId: job.projectId.toString(),
      type: job.type,
      status: job.status,
      url: job.url,
      caption: job.caption,
      durationSeconds: job.durationSeconds,
      error: job.error,
      createdAt: job.createdAt,
    };
  }
}
