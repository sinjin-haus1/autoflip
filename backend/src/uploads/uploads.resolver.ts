import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { Upload } from './schemas/upload.schema';
import { UploadBeforeAfterInput } from './dto/upload.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => Upload)
@UseGuards(GqlAuthGuard)
export class UploadsResolver {
  constructor(private uploadsService: UploadsService) {}

  @Mutation(() => Upload)
  async uploadBeforeAfter(
    @CurrentUser() user: { userId: string },
    @Args('input') input: UploadBeforeAfterInput,
  ): Promise<Upload> {
    return this.uploadsService.uploadBeforeAfter(user.userId, input.before, input.after);
  }

  @Query(() => [Upload])
  async getUploads(@CurrentUser() user: { userId: string }): Promise<Upload[]> {
    return this.uploadsService.getUploads(user.userId);
  }

  @Query(() => Upload, { nullable: true })
  async getUpload(@Args('id') id: string): Promise<Upload | null> {
    return this.uploadsService.getUploadById(id);
  }
}