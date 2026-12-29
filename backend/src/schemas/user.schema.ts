import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class User extends Document {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  name: string;

  /** Hashed password. Optional so seeded/demo users without auth still work. */
  @Prop({ required: false })
  password?: string;

  @Prop({ required: false, default: 'user' })
  role?: string;

  createdAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);