import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UploadsService } from './uploads.service';
import { UploadsResolver } from './uploads.resolver';
import { Upload, UploadSchema } from './schemas/upload.schema';
import { CloudinaryService } from './cloudinary.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Upload.name, schema: UploadSchema }]),
  ],
  providers: [UploadsService, UploadsResolver, CloudinaryService],
  exports: [UploadsService, CloudinaryService],
})
export class UploadsModule {}