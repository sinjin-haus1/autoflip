import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class PostResult {
  @Field()
  success: boolean;

  @Field({ nullable: true })
  postId?: string;

  @Field({ nullable: true })
  postUrl?: string;

  @Field({ nullable: true })
  error?: string;
}