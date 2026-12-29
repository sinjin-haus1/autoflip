import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Upload, UploadDocument } from './schemas/upload.schema';
import { CloudinaryService } from './cloudinary.service';

@Injectable()
export class UploadsService {
  constructor(
    @InjectModel(Upload.name) private uploadModel: Model<UploadDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  async uploadBeforeAfter(
    userId: string,
    beforeBase64: string,
    afterBase64: string,
  ): Promise<Upload> {
    // Upload both images to Cloudinary
    const [beforeResult, afterResult] = await Promise.all([
      this.cloudinaryService.uploadFromBase64(beforeBase64, 'autoflip/before'),
      this.cloudinaryService.uploadFromBase64(afterBase64, 'autoflip/after'),
    ]);

    const upload = new this.uploadModel({
      userId,
      beforeImageUrl: beforeResult.url,
      afterImageUrl: afterResult.url,
      cloudinaryBeforeId: beforeResult.publicId,
      cloudinaryAfterId: afterResult.publicId,
    });

    return upload.save();
  }

  async getUploads(userId: string): Promise<Upload[]> {
    return this.uploadModel.find({ userId }).sort({ createdAt: -1 });
  }

  async getUploadById(id: string): Promise<Upload | null> {
    return this.uploadModel.findById(id);
  }

  async deleteUpload(id: string, userId: string): Promise<boolean> {
    const upload = await this.uploadModel.findOne({ _id: id, userId });
    if (!upload) return false;

    await Promise.all([
      this.cloudinaryService.deleteImage(upload.cloudinaryBeforeId),
      this.cloudinaryService.deleteImage(upload.cloudinaryAfterId),
    ]);

    await this.uploadModel.deleteOne({ _id: id });
    return true;
  }
}