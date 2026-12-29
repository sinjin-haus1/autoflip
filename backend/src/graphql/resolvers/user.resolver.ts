import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../../schemas/user.schema';
import { UserType } from '../types/user.type';

@Resolver(() => UserType)
export class UserResolver {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  @Query(() => [UserType])
  async users(): Promise<UserType[]> {
    const users = await this.userModel.find().sort({ createdAt: -1 });
    return users.map((user) => this.toType(user));
  }

  @Query(() => UserType, { nullable: true })
  async user(@Args('id', { type: () => ID }) id: string): Promise<UserType | null> {
    const user = await this.userModel.findById(id);
    return user ? this.toType(user) : null;
  }

  @Mutation(() => UserType)
  async createUser(
    @Args('email') email: string,
    @Args('name') name: string,
  ): Promise<UserType> {
    const existing = await this.userModel.findOne({ email });
    if (existing) return this.toType(existing);
    const user = await new this.userModel({ email, name }).save();
    return this.toType(user);
  }

  private toType(user: User & { _id: Types.ObjectId }): UserType {
    return {
      _id: user._id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    };
  }
}
