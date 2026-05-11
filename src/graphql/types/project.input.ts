import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty } from 'class-validator';

@InputType()
export class CreateProjectInput {
  @Field()
  @IsNotEmpty()
  userId: string;

  @Field({ nullable: true })
  beforeImage?: string;

  @Field({ nullable: true })
  afterImage?: string;
}