import { InputType, Field } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { SocialPlatform } from '../../social/social.service';

@InputType()
export class PublishVideoInput {
  @Field(() => SocialPlatform)
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;

  @Field()
  @IsNotEmpty()
  videoJobId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  videoUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  caption?: string;
}
