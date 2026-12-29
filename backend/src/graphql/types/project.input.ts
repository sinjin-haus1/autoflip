import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';

@InputType()
export class CreateProjectInput {
  @Field()
  @IsNotEmpty()
  userId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  beforeImage?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  afterImage?: string;

  @Field({ nullable: true })
  @IsOptional()
  businessName?: string;

  @Field({ nullable: true })
  @IsOptional()
  service?: string;
}
