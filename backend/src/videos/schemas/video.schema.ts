import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';

export enum VideoStyle {
  CERAMIC_COAT = 'CERAMIC_COAT',
  PPF_WRAP = 'PPF_WRAP',
  CORRECTION_DETAIL = 'CORRECTION_DETAIL',
  SHOWROOM_SHINE = 'SHOWROOM_SHINE',
  CERAMIC_COAT_PREMIUM = 'CERAMIC_COAT_PREMIUM',
}

registerEnumType(VideoStyle, { name: 'VideoStyle' });

export enum AspectRatio {
  NINE_BY_SIXTEEN = 'NINE_BY_SIXTEEN',
  ONE_BY_ONE = 'ONE_BY_ONE',
  SIXTEEN_BY_NINE = 'SIXTEEN_BY_NINE',
}

registerEnumType(AspectRatio, { name: 'AspectRatio' });

export enum VideoStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

registerEnumType(VideoStatus, { name: 'VideoStatus' });

export type VideoDocument = Video & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Video {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  userId: string;

  @Field()
  @Prop({ required: true })
  uploadId: string;

  @Field(() => VideoStatus)
  @Prop({ default: VideoStatus.PENDING })
  status: VideoStatus;

  @Field({ nullable: true })
  @Prop()
  videoUrl: string;

  @Field({ nullable: true })
  @Prop()
  cloudinaryId: string;

  @Field(() => VideoStyle)
  @Prop({ required: true, enum: VideoStyle })
  style: VideoStyle;

  @Field(() => AspectRatio)
  @Prop({ required: true, enum: AspectRatio })
  aspectRatio: AspectRatio;

  @Field({ nullable: true })
  @Prop()
  thumbnailUrl: string;

  @Field({ nullable: true })
  @Prop()
  errorMessage: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const VideoSchema = SchemaFactory.createForClass(Video);