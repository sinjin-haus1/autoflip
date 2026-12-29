import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Account, AccountDocument, Platform, AccountStatus } from './schemas/account.schema';

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(Account.name) private accountModel: Model<AccountDocument>,
  ) {}

  async connectAccount(userId: string, platform: Platform, accessToken: string, refreshToken?: string, expiresAt?: Date, displayName?: string): Promise<Account> {
    const existing = await this.accountModel.findOne({ userId, platform });
    if (existing) {
      existing.accessToken = accessToken;
      if (refreshToken) existing.refreshToken = refreshToken;
      if (expiresAt) existing.expiresAt = expiresAt;
      if (displayName) existing.accountDisplayName = displayName;
      existing.status = AccountStatus.ACTIVE;
      return existing.save();
    }

    const account = new this.accountModel({
      userId,
      platform,
      accessToken,
      refreshToken,
      expiresAt,
      accountDisplayName: displayName || `${platform} Account`,
      status: AccountStatus.ACTIVE,
    });

    return account.save();
  }

  async disconnectAccount(userId: string, platform: Platform): Promise<Account> {
    const account = await this.accountModel.findOne({ userId, platform });
    if (!account) {
      throw new NotFoundException('Account not found');
    }

    account.status = AccountStatus.DISCONNECTED;
    account.accessToken = '';
    account.refreshToken = '';
    return account.save();
  }

  async getAccounts(userId: string): Promise<Account[]> {
    return this.accountModel.find({ userId });
  }

  async getAccountByPlatform(userId: string, platform: Platform): Promise<Account | null> {
    return this.accountModel.findOne({ userId, platform, status: AccountStatus.ACTIVE });
  }

  async refreshToken(platform: Platform, refreshToken: string): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date }> {
    // Mock implementation - in production, call platform-specific refresh endpoints
    return {
      accessToken: `refreshed_token_${Date.now()}`,
      refreshToken: `new_refresh_${Date.now()}`,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
  }
}