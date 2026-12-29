import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { Account } from './schemas/account.schema';
import { ConnectAccountInput } from './dto/connect-account.input';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Platform } from './schemas/account.schema';

@Resolver(() => Account)
@UseGuards(GqlAuthGuard)
export class AccountsResolver {
  constructor(private accountsService: AccountsService) {}

  @Query(() => [Account])
  async getAccounts(@CurrentUser() user: { userId: string }): Promise<Account[]> {
    return this.accountsService.getAccounts(user.userId);
  }

  @Mutation(() => Account)
  async connectAccount(
    @CurrentUser() user: { userId: string },
    @Args('input') input: ConnectAccountInput,
  ): Promise<Account> {
    return this.accountsService.connectAccount(
      user.userId,
      input.platform,
      input.accessToken,
      input.refreshToken,
      input.expiresAt,
      input.displayName,
    );
  }

  @Mutation(() => Account)
  async disconnectAccount(
    @CurrentUser() user: { userId: string },
    @Args('platform', { type: () => Platform }) platform: Platform,
  ): Promise<Account> {
    return this.accountsService.disconnectAccount(user.userId, platform);
  }
}