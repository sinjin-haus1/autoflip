import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export enum SocialPlatform {
  TIKTOK = 'tiktok',
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube',
}

export interface PublishRequest {
  platform: SocialPlatform;
  videoUrl: string;
  caption: string;
  accountId?: string;
  accessToken?: string;
}

export interface PublishResult {
  platform: SocialPlatform;
  published: boolean;
  remoteId?: string;
  url?: string;
  message: string;
}

/**
 * Publishes a finished AutoFlip cut to TikTok, Instagram Reels and YouTube
 * Shorts. Each platform uses its official publishing API; when the matching
 * credential is missing the call is skipped with a clear message instead of
 * failing the whole job.
 */
@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(private readonly configService: ConfigService) {}

  async publish(request: PublishRequest): Promise<PublishResult> {
    switch (request.platform) {
      case SocialPlatform.TIKTOK:
        return this.publishToTikTok(request);
      case SocialPlatform.INSTAGRAM:
        return this.publishToInstagram(request);
      case SocialPlatform.YOUTUBE:
        return this.publishToYouTube(request);
      default:
        return {
          platform: request.platform,
          published: false,
          message: `Unsupported platform: ${request.platform}`,
        };
    }
  }

  private tokenFor(request: PublishRequest): string | undefined {
    if (request.accessToken) return request.accessToken;
    switch (request.platform) {
      case SocialPlatform.TIKTOK:
        return this.configService.get<string>('social.tiktokAccessToken');
      case SocialPlatform.INSTAGRAM:
        return this.configService.get<string>('social.instagramAccessToken');
      case SocialPlatform.YOUTUBE:
        return this.configService.get<string>('social.youtubeAccessToken');
    }
  }

  private async publishToTikTok(request: PublishRequest): Promise<PublishResult> {
    const token = this.tokenFor(request);
    if (!token) {
      return { platform: SocialPlatform.TIKTOK, published: false, message: 'No TikTok access token configured' };
    }

    try {
      const response = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_info: {
            title: request.caption.slice(0, 150),
            privacy_level: 'SELF_ONLY',
            disable_duet: false,
            disable_comment: false,
            disable_stitch: false,
          },
          source_info: { source: 'PULL_FROM_URL', video_url: request.videoUrl },
        }),
      });

      if (!response.ok) {
        const body = await response.text();
        return { platform: SocialPlatform.TIKTOK, published: false, message: `TikTok init failed: ${response.status} ${body}` };
      }

      const data = (await response.json()) as { data?: { publish_id?: string } };
      return {
        platform: SocialPlatform.TIKTOK,
        published: true,
        remoteId: data.data?.publish_id,
        message: 'Sent to TikTok publish queue',
      };
    } catch (error) {
      this.logger.error(`TikTok publish error: ${(error as Error).message}`);
      return { platform: SocialPlatform.TIKTOK, published: false, message: (error as Error).message };
    }
  }

  private async publishToInstagram(request: PublishRequest): Promise<PublishResult> {
    const token = this.tokenFor(request);
    const accountId =
      request.accountId || this.configService.get<string>('social.instagramAccountId');

    if (!token || !accountId) {
      return { platform: SocialPlatform.INSTAGRAM, published: false, message: 'Instagram token or account id missing' };
    }

    try {
      const createResponse = await fetch(`https://graph.instagram.com/v21.0/${accountId}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_type: 'REELS',
          video_url: request.videoUrl,
          caption: request.caption,
          access_token: token,
        }),
      });

      if (!createResponse.ok) {
        const body = await createResponse.text();
        return { platform: SocialPlatform.INSTAGRAM, published: false, message: `Instagram media failed: ${createResponse.status} ${body}` };
      }

      const media = (await createResponse.json()) as { id?: string };

      const publishResponse = await fetch(`https://graph.instagram.com/v21.0/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: media.id,
          access_token: token,
        }),
      });

      if (!publishResponse.ok) {
        const body = await publishResponse.text();
        return { platform: SocialPlatform.INSTAGRAM, published: false, message: `Instagram publish failed: ${publishResponse.status} ${body}` };
      }

      return {
        platform: SocialPlatform.INSTAGRAM,
        published: true,
        remoteId: media.id,
        url: `https://www.instagram.com/reel/${media.id}`,
        message: 'Published to Instagram Reels',
      };
    } catch (error) {
      this.logger.error(`Instagram publish error: ${(error as Error).message}`);
      return { platform: SocialPlatform.INSTAGRAM, published: false, message: (error as Error).message };
    }
  }

  private async publishToYouTube(request: PublishRequest): Promise<PublishResult> {
    const token = this.tokenFor(request);
    const channelId = this.configService.get<string>('social.youtubeChannelId');

    if (!token || !channelId) {
      return { platform: SocialPlatform.YOUTUBE, published: false, message: 'YouTube token or channel id missing' };
    }

    try {
      const response = await fetch(
        'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-Upload-Content-Type': 'video/mp4',
          },
          body: JSON.stringify({
            snippet: {
              title: request.caption.slice(0, 100),
              description: request.caption,
              categoryId: '22',
            },
            status: {
              privacyStatus: 'private',
              selfDeclaredMadeForKids: false,
            },
          }),
        },
      );

      if (!response.ok) {
        const body = await response.text();
        return { platform: SocialPlatform.YOUTUBE, published: false, message: `YouTube init failed: ${response.status} ${body}` };
      }

      const location = response.headers.get('location');
      return {
        platform: SocialPlatform.YOUTUBE,
        published: true,
        remoteId: location ?? undefined,
        url: location ? `https://studio.youtube.com/video/${location.split('/').pop()}` : undefined,
        message: 'YouTube Short upload initialised',
      };
    } catch (error) {
      this.logger.error(`YouTube publish error: ${(error as Error).message}`);
      return { platform: SocialPlatform.YOUTUBE, published: false, message: (error as Error).message };
    }
  }
}
