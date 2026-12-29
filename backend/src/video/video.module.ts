import { Module } from '@nestjs/common';
import { FfmpegService } from './ffmpeg.service';
import { TtsService } from './tts.service';
import { VoiceoverCopyService } from './voiceover-copy.service';
import { VideoGeneratorService } from './video-generator.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [CloudinaryModule],
  providers: [FfmpegService, TtsService, VoiceoverCopyService, VideoGeneratorService],
  exports: [FfmpegService, TtsService, VoiceoverCopyService, VideoGeneratorService],
})
export class VideoModule {}
