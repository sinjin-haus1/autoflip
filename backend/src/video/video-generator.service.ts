import { Injectable, Logger } from '@nestjs/common';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { FfmpegService } from './ffmpeg.service';
import { TtsService } from './tts.service';
import { VoiceoverCopyService } from './voiceover-copy.service';
import { mkdtemp, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join, extname } from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';

export interface GenerateVideoOptions {
  beforeImageUrl: string;
  afterImageUrl: string;
  businessName?: string;
  service?: string;
  voiceoverEnabled?: boolean;
}

export interface GeneratedVideo {
  videoUrl: string;
  durationSeconds: number;
  sizeBytes: number;
  voiceoverProvider?: string;
  caption: string;
}

/**
 * Orchestrates the AutoFlip generation pipeline:
 * download stills -> voiceover -> ffmpeg transition cut -> Cloudinary upload.
 */
@Injectable()
export class VideoGeneratorService {
  private readonly logger = new Logger(VideoGeneratorService.name);

  constructor(
    private readonly ffmpegService: FfmpegService,
    private readonly ttsService: TtsService,
    private readonly copyService: VoiceoverCopyService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async generate(options: GenerateVideoOptions): Promise<GeneratedVideo> {
    const workDir = await mkdtemp(join(tmpdir(), 'autoflip-job-'));

    try {
      const beforePath = join(workDir, `before${extname(new URL(options.beforeImageUrl).pathname) || '.jpg'}`);
      const afterPath = join(workDir, `after${extname(new URL(options.afterImageUrl).pathname) || '.jpg'}`);

      await this.download(options.beforeImageUrl, beforePath);
      await this.download(options.afterImageUrl, afterPath);

      let voiceoverPath: string | undefined;
      let voiceoverProvider: string | undefined;

      if (options.voiceoverEnabled !== false) {
        const script = this.copyService.buildScript({
          businessName: options.businessName,
          service: options.service,
        });
        const voiceover = await this.ttsService.synthesize(script);
        voiceoverPath = voiceover.audioPath;
        voiceoverProvider = voiceover.provider;
      }

      const render = await this.ffmpegService.renderTransition(beforePath, afterPath, {
        voiceoverPath,
      });

      const videoBuffer = await (await import('fs/promises')).readFile(render.outputPath);
      const videoUrl = await this.cloudinaryService.uploadBuffer(videoBuffer, {
        resourceType: 'video',
        folder: 'autoflip/videos',
      });

      return {
        videoUrl,
        durationSeconds: render.durationSeconds,
        sizeBytes: render.sizeBytes,
        voiceoverProvider,
        caption: this.copyService.buildCaption({
          businessName: options.businessName,
          service: options.service,
        }),
      };
    } catch (error) {
      this.logger.error(`Video generation failed: ${(error as Error).message}`);
      throw error;
    } finally {
      await rm(workDir, { recursive: true, force: true });
    }
  }

  private async download(url: string, destination: string): Promise<void> {
    const response = await fetch(url);
    if (!response.ok || !response.body) {
      throw new Error(`Failed to download ${url}: ${response.status}`);
    }
    await pipeline(Readable.fromWeb(response.body as never), (await import('fs')).createWriteStream(destination));
  }
}
