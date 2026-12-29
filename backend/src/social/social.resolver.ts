import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SocialService, PostResult } from './social.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class SocialResolver {
  constructor(private socialService: SocialService) {}

  @Mutation(() => PostResult)
  async postToTikTok(
    @CurrentUser() user: { userId: string },
    @Args('videoId') videoId: string,
  ): Promise<PostResult> {
    return this.socialService.postToTikTok(videoId, user.userId);
  }

  @Mutation(() => PostResult)
  async postToInstagram(
    @CurrentUser() user: { userId: string },
    @Args('videoId') videoId: string,
  ): Promise<PostResult> {
    return this.socialService.postToInstagram(videoId, user.userId);
  }

  @Mutation(() => PostResult)
  async postToYouTube(
    @CurrentUser() user: { userId: string },
    @Args('videoId') videoId: string,
  ): Promise<PostResult> {
    return this.socialService.postToYouTube(videoId, user.userId);
  }
}