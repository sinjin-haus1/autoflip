import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthResponse } from './dto/auth.response';
import { RegisterInput, LoginInput } from './dto/auth.input';
import { GqlAuthGuard } from './guards/gql-auth.guard';

@Resolver()
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @Mutation(() => AuthResponse)
  async register(@Args('input') input: RegisterInput): Promise<AuthResponse> {
    const result = await this.authService.register(input);
    return {
      accessToken: result.accessToken,
      userId: result.user._id.toString(),
      email: result.user.email,
    };
  }

  @Mutation(() => AuthResponse)
  async login(@Args('input') input: LoginInput): Promise<AuthResponse> {
    const result = await this.authService.login(input);
    return {
      accessToken: result.accessToken,
      userId: result.user._id.toString(),
      email: result.user.email,
    };
  }

  @Query(() => String)
  @UseGuards(GqlAuthGuard)
  healthCheck(): string {
    return 'AutoFlip API is running!';
  }
}