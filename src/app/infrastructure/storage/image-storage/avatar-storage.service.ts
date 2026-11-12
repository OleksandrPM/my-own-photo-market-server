import { Injectable } from '@nestjs/common';
import { R2Service } from '../r2/r2.service';
import { ImageProcessingService } from '../../../common/image-processing/image-processing.service';
import { ImageMime } from '../../../common/image-processing/image-processing.types';
import { StorageFolder } from '../storage-paths';
import { ImageVariant } from './image-storage.types';
import { IMAGE_PRESETS } from './image-storage.constants';

@Injectable()
export class AvatarStorageService {
  constructor(
    private readonly r2: R2Service,
    private readonly imageProcessing: ImageProcessingService,
  ) {}

  private buildAvatarKey(userId: number): string {
    return `${StorageFolder.PROFILES}/${userId}/${ImageVariant.AVATAR}.${IMAGE_PRESETS[ImageVariant.AVATAR].format}`;
  }

  async getAvatarUrl(userId: number): Promise<string> {
    return this.r2.createSignedUrl(this.buildAvatarKey(userId), 3600);
  }

  async uploadAvatar(
    userId: number,
    file: Express.Multer.File,
  ): Promise<string> {
    const resized = await this.imageProcessing.process(
      file.buffer,
      IMAGE_PRESETS.avatar,
    );

    return this.r2.uploadObject(
      this.buildAvatarKey(userId),
      resized,
      ImageMime.WEBP,
    );
  }

  async deleteAvatar(userId: number): Promise<void> {
    await this.r2.deleteObject(this.buildAvatarKey(userId));
  }
}
