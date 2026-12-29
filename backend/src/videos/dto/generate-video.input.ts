import { InputType, Field } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';
import { VideoStyle, AspectRatio } from '../schemas/video.schema';

@InputType()
export class GenerateVideoInput {
  @Field()
  uploadId: string;

  @Field(() => VideoStyle)
  @IsEnum(VideoStyle)
  style: VideoStyle;

  @Field(() => AspectRatio)
  @IsEnum(AspectRatio)
  aspectRatio: AspectRatio;
}