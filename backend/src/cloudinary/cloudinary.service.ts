import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('cloudinary.cloud_name'),
      api_key: this.configService.get('cloudinary.api_key'),
      api_secret: this.configService.get('cloudinary.api_secret'),
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    return this.uploadBuffer(file.buffer, { resourceType: 'image', folder: 'autoflip' });
  }

  async uploadVideo(file: Express.Multer.File): Promise<string> {
    return this.uploadBuffer(file.buffer, { resourceType: 'video', folder: 'autoflip/videos' });
  }

  /** Uploads a raw buffer (e.g. a rendered ffmpeg cut) to Cloudinary. */
  async uploadBuffer(
    buffer: Buffer,
    options: { resourceType?: 'image' | 'video' | 'raw'; folder?: string } = {},
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder || 'autoflip',
          resource_type: options.resourceType || 'raw',
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }
          if (!result?.secure_url) {
            reject(new Error('Cloudinary upload did not return a URL'));
            return;
          }
          resolve(result.secure_url);
        },
      );
      uploadStream.end(buffer);
    });
  }
}
