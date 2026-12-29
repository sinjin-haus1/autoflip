import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UploadBeforeAfterInput {
  @Field()
  before: string; // Base64 encoded image

  @Field()
  after: string; // Base64 encoded image
}