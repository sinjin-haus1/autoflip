import { InputType, Field } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';
import { Platform } from '../schemas/account.schema';

@InputType()
export class ConnectAccountInput {
  @Field(() => Platform)
  @IsEnum(Platform)
  platform: Platform;

  @Field()
  accessToken: string;

  @Field({ nullable: true })
  refreshToken?: string;

  @Field({ nullable: true })
  expiresAt?: Date;

  @Field({ nullable: true })
  displayName?: string;
}