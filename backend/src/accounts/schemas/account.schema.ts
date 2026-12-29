import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';

export enum Platform {
  TIKTOK = 'TIKTOK',
  INSTAGRAM = 'INSTAGRAM',
  YOUTUBE = 'YOUTUBE',
}

registerEnumType(Platform, { name: 'Platform' });

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  DISCONNECTED = 'DISCONNECTED',
  EXPIRED = 'EXPIRED',
}

registerEnumType(AccountStatus, { name: 'AccountStatus' });

export type AccountDocument = Account & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Account {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  userId: string;

  @Field(() => Platform)
  @Prop({ required: true, enum: Platform })
  platform: Platform;

  @Field()
  @Prop({ required: true })
  accessToken: string;

  @Prop()
  refreshToken: string;

  @Field()
  @Prop()
  expiresAt: Date;

  @Field(() => AccountStatus)
  @Prop({ default: AccountStatus.ACTIVE })
  status: AccountStatus;

  @Field()
  @Prop()
  accountDisplayName: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const AccountSchema = SchemaFactory.createForClass(Account);