import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VideosService } from './videos.service';
import { VideosResolver } from './videos.resolver';
import { Video, VideoSchema } from './schemas/video.schema';
import { VideoGeneratorService } from './video-generator.service';
import { CloudinaryService } from '../uploads/cloudinary.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
  ],
  providers: [VideosService, VideosResolver, VideoGeneratorService, CloudinaryService],
  exports: [VideosService],
})
export class VideosModule {}