import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VideosService } from './videos.service';
import { Video } from './schemas/video.schema';
import { GenerateVideoInput } from './dto/generate-video.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => Video)
@UseGuards(GqlAuthGuard)
export class VideosResolver {
  constructor(private videosService: VideosService) {}

  @Mutation(() => Video)
  async generateVideo(
    @CurrentUser() user: { userId: string },
    @Args('uploadId') uploadId: string,
    @Args('style', { type: () => String }) style: string,
    @Args('aspectRatio', { type: () => String }) aspectRatio: string,
  ): Promise<Video> {
    return this.videosService.generateVideo(user.userId, uploadId, style, aspectRatio);
  }

  @Query(() => [Video])
  async getVideos(@CurrentUser() user: { userId: string }): Promise<Video[]> {
    return this.videosService.getVideos(user.userId);
  }

  @Query(() => Video, { nullable: true })
  async getVideo(@Args('id') id: string): Promise<Video | null> {
    return this.videosService.getVideo(id);
  }
}