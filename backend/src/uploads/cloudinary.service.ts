import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as streamifier from 'streamifier';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadFromBase64(base64String: string, folder: string = 'autoflip'): Promise<{ url: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else if (!result) reject(new Error('Cloudinary returned no result'));
          else resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );

      streamifier.createReadStream(Buffer.from(base64String, 'base64')).pipe(uploadStream);
    });
  }

  async uploadFromUrl(url: string, folder: string = 'autoflip'): Promise<{ url: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        url,
        {
          folder,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else if (!result) reject(new Error('Cloudinary returned no result'));
          else resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  generateSignedUploadUrl(publicId: string, folder: string = 'autoflip'): string {
    return cloudinary.url(`${folder}/${publicId}`, {
      signature: true,
      timestamp: Math.floor(Date.now() / 1000),
    });
  }

  async uploadVideoBuffer(buffer: Buffer, filename: string): Promise<{ url: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'autoflip/videos',
          resource_type: 'video',
        },
        (error, result) => {
          if (error) reject(error);
          else if (!result) reject(new Error('Cloudinary returned no result'));
          else resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );

      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }
}