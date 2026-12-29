import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { VideosService } from '../videos/videos.service';
import { AccountsService } from '../accounts/accounts.service';
import { Platform } from '../accounts/schemas/account.schema';
import { VideoStatus } from '../videos/schemas/video.schema';

export interface PostResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

@Injectable()
export class SocialService {
  constructor(
    private videosService: VideosService,
    private accountsService: AccountsService,
  ) {}

  async postToTikTok(videoId: string, userId: string): Promise<PostResult> {
    const video = await this.videosService.getVideo(videoId);
    if (!video) throw new NotFoundException('Video not found');
    if (video.status !== VideoStatus.COMPLETED) throw new BadRequestException('Video not ready for posting');
    
    const account = await this.accountsService.getAccountByPlatform(userId, Platform.TIKTOK);
    if (!account) throw new BadRequestException('TikTok account not connected');

    // Mock TikTok API call - in production, use TikTok API v2
    const caption = this.generateCaption(video.style);
    
    return {
      success: true,
      postId: `tiktok_${Date.now()}`,
      postUrl: `https://www.tiktok.com/@user/video/${Date.now()}`,
    };
  }

  async postToInstagram(videoId: string, userId: string): Promise<PostResult> {
    const video = await this.videosService.getVideo(videoId);
    if (!video) throw new NotFoundException('Video not found');
    if (video.status !== VideoStatus.COMPLETED) throw new BadRequestException('Video not ready for posting');
    
    const account = await this.accountsService.getAccountByPlatform(userId, Platform.INSTAGRAM);
    if (!account) throw new BadRequestException('Instagram account not connected');

    // Mock Instagram API call - in production, use Instagram Graph API
    const caption = this.generateCaption(video.style);
    
    return {
      success: true,
      postId: `ig_${Date.now()}`,
      postUrl: `https://www.instagram.com/p/${Date.now()}/`,
    };
  }

  async postToYouTube(videoId: string, userId: string): Promise<PostResult> {
    const video = await this.videosService.getVideo(videoId);
    if (!video) throw new NotFoundException('Video not found');
    if (video.status !== VideoStatus.COMPLETED) throw new BadRequestException('Video not ready for posting');
    
    const account = await this.accountsService.getAccountByPlatform(userId, Platform.YOUTUBE);
    if (!account) throw new BadRequestException('YouTube account not connected');

    // Mock YouTube API call - in production, use YouTube Data API v3
    const title = this.generateYouTubeTitle(video.style);
    const description = this.generateYouTubeDescription(video.style);
    
    return {
      success: true,
      postId: `yt_${Date.now()}`,
      postUrl: `https://www.youtube.com/video/${Date.now()}`,
    };
  }

  private generateCaption(style: string): string {
    const hashtags = '#carkulture #cardetail #transform #detailing #ceramiccoat #ppf #showcar #clean #premium';
    return `${this.getStyleDescription(style)}\n\n${hashtags}`;
  }

  private getStyleDescription(style: string): string {
    const descriptions: Record<string, string> = {
      CERAMIC_COAT: '🔥 Ceramic coating transformation. Hydrophobic protection meets stunning shine.',
      PPF_WRAP: '🛡️ PPF installation complete. Full paint protection activated.',
      CORRECTION_DETAIL: '✨ Paint correction magic. From swirls to showroom perfection.',
      SHOWROOM_SHINE: '🚗 Showroom shine delivered. This is what clean looks like.',
      CERAMIC_COAT_PREMIUM: '💎 Premium ceramic coating experience. Ultimate protection, ultimate shine.',
    };
    return descriptions[style] || descriptions.CERAMIC_COAT;
  }

  private generateYouTubeTitle(style: string): string {
    const titles: Record<string, string> = {
      CERAMIC_COAT: 'Ceramic Coating Transformation | Ultimate Car Care',
      PPF_WRAP: 'Paint Protection Film Install | Full Wrap',
      CORRECTION_DETAIL: 'Paint Correction Detail | Before & After',
      SHOWROOM_SHINE: 'Showroom Shine Detail | Pro Techniques',
      CERAMIC_COAT_PREMIUM: 'Premium Ceramic Coating Experience | Car Revival',
    };
    return titles[style] || titles.CERAMIC_COAT;
  }

  private generateYouTubeDescription(style: string): string {
    return `${this.getStyleDescription(style)}

🔧 Services offered:
- Ceramic Coating
- Paint Protection Film (PPF)
- Paint Correction
- Showroom Shine Detailing

#CarDetail #CeramicCoating #PPF #CarTransform #Detailing`;

  }
}