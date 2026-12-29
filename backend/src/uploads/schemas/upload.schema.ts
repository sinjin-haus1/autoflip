import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ObjectType, ID } from '@nestjs/graphql';

export type UploadDocument = Upload & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Upload {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  userId: string;

  @Field()
  @Prop({ required: true })
  beforeImageUrl: string;

  @Field()
  @Prop({ required: true })
  afterImageUrl: string;

  @Field()
  @Prop({ required: true })
  cloudinaryBeforeId: string;

  @Field()
  @Prop({ required: true })
  cloudinaryAfterId: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const UploadSchema = SchemaFactory.createForClass(Upload);