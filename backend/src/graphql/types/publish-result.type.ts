import { ObjectType, Field, registerEnumType } from '@nestjs/graphql';
import { SocialPlatform } from '../../social/social.service';

registerEnumType(SocialPlatform, { name: 'SocialPlatform' });

export { SocialPlatform };

@ObjectType()
export class PublishResultType {
  @Field(() => SocialPlatform)
  platform: SocialPlatform;

  @Field()
  published: boolean;

  @Field({ nullable: true })
  remoteId?: string;

  @Field({ nullable: true })
  url?: string;

  @Field()
  message: string;
}
