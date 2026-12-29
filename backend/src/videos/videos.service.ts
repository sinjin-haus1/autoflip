import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument, VideoStatus } from './schemas/video.schema';
import { VideoGeneratorService } from './video-generator.service';
import { UploadsService } from '../uploads/uploads.service';

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
    private videoGenerator: VideoGeneratorService,
    private uploadsService: UploadsService,
  ) {}

  async generateVideo(
    userId: string,
    uploadId: string,
    style: string,
    aspectRatio: string,
  ): Promise<Video> {
    const upload = await this.uploadsService.getUploadById(uploadId);
    if (!upload) {
      throw new NotFoundException('Upload not found');
    }

    const video = new this.videoModel({
      userId,
      uploadId,
      style,
      aspectRatio,
      status: VideoStatus.PENDING,
    });
    await video.save();

    // Start async video generation
    this.processVideo(video._id.toString(), upload.beforeImageUrl, upload.afterImageUrl, style, aspectRatio)
      .catch(console.error);

    return video;
  }

  private async processVideo(
    videoId: string,
    beforeImageUrl: string,
    afterImageUrl: string,
    style: string,
    aspectRatio: string,
  ): Promise<void> {
    try {
      await this.videoModel.findByIdAndUpdate(videoId, { status: VideoStatus.PROCESSING });

      const result = await this.videoGenerator.generateVideo(
        beforeImageUrl,
        afterImageUrl,
        style,
        aspectRatio,
        videoId,
      );

      await this.videoModel.findByIdAndUpdate(videoId, {
        status: VideoStatus.COMPLETED,
        videoUrl: result.videoUrl,
        cloudinaryId: result.cloudinaryId,
      });
    } catch (error) {
      await this.videoModel.findByIdAndUpdate(videoId, {
        status: VideoStatus.FAILED,
        errorMessage: error.message,
      });
    }
  }

  async getVideos(userId: string): Promise<Video[]> {
    return this.videoModel.find({ userId }).sort({ createdAt: -1 }).populate('uploadId');
  }

  async getVideo(id: string): Promise<Video | null> {
    return this.videoModel.findById(id).populate('uploadId');
  }

  async getVideosByStatus(userId: string, status: VideoStatus): Promise<Video[]> {
    return this.videoModel.find({ userId, status }).sort({ createdAt: -1 });
  }
}