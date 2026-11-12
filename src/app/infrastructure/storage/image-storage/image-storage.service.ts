import { Injectable } from '@nestjs/common';
import { R2Service } from '../r2/r2.service';
import { ImageProcessingService } from '../../../common/image-processing/image-processing.service';
import { MIME_TO_FORMAT } from '../../../common/image-processing/image-processing.constants';
import {
  ImageFormat,
  ImageMime,
} from '../../../common/image-processing/image-processing.types';
import { IMAGE_PRESETS } from './image-storage.constants';
import { ImageVariant } from './image-storage.types';
import { StorageFolder } from '../storage-paths';

@Injectable()
export class ImageStorageService {
  constructor(
    private readonly r2: R2Service,
    private readonly imageProcessing: ImageProcessingService,
  ) {}

  private buildImageKey(
    imageId: string,
    imageName: ImageVariant,
    ext: ImageFormat,
  ): string {
    return `${StorageFolder.IMAGES}/${imageId}/${imageName}.${ext}`;
  }

  // Source image
  async uploadSourceImage(imageId: string, image: Express.Multer.File) {
    const imageMime = image.mimetype as ImageMime;
    const key = this.buildImageKey(
      imageId,
      ImageVariant.SOURCE,
      MIME_TO_FORMAT[imageMime],
    );

    await this.r2.uploadObject(key, image.buffer, image.mimetype);

    return key;
  }

  async deleteSourceImage(imageId: string, imageFormat: ImageFormat) {
    const key = this.buildImageKey(imageId, ImageVariant.SOURCE, imageFormat);

    await this.r2.deleteObject(key);
  }

  // Public image
  async uploadPublicImage(imageId: string, image: Express.Multer.File) {
    const resized = await this.imageProcessing.process(
      image.buffer,
      IMAGE_PRESETS[ImageVariant.PUBLIC],
    );
    const key = this.buildImageKey(
      imageId,
      ImageVariant.PUBLIC,
      IMAGE_PRESETS[ImageVariant.PUBLIC].format,
    );

    await this.r2.uploadObject(key, resized, ImageMime.WEBP);

    return key;
  }

  async deletePublicImage(imageId: string) {
    const key = this.buildImageKey(
      imageId,
      ImageVariant.PUBLIC,
      IMAGE_PRESETS[ImageVariant.PUBLIC].format,
    );

    await this.r2.deleteObject(key);
  }

  // Gallery image
  async uploadGalleryImage(imageId: string, file: Express.Multer.File) {
    const resized = await this.imageProcessing.process(
      file.buffer,
      IMAGE_PRESETS[ImageVariant.GALLERY],
    );
    const key = this.buildImageKey(
      imageId,
      ImageVariant.GALLERY,
      IMAGE_PRESETS[ImageVariant.GALLERY].format,
    );

    await this.r2.uploadObject(key, resized, ImageMime.WEBP);

    return key;
  }

  async deleteGalleryImage(imageId: string) {
    const key = this.buildImageKey(
      imageId,
      ImageVariant.GALLERY,
      IMAGE_PRESETS[ImageVariant.GALLERY].format,
    );

    await this.r2.deleteObject(key);
  }

  // Thumb image
  async uploadThumbImage(imageId: string, file: Express.Multer.File) {
    const resized = await this.imageProcessing.process(
      file.buffer,
      IMAGE_PRESETS.thumb,
    );
    const key = this.buildImageKey(
      imageId,
      ImageVariant.THUMB,
      IMAGE_PRESETS.thumb.format,
    );

    await this.r2.uploadObject(key, resized, ImageMime.WEBP);

    return key;
  }

  async deleteThumbImage(imageId: string) {
    const key = this.buildImageKey(
      imageId,
      ImageVariant.THUMB,
      IMAGE_PRESETS.thumb.format,
    );

    await this.r2.deleteObject(key);
  }

  async uploadImage(imageId: string, image: Express.Multer.File) {
    const [sourceKey, publicKey, galleryKey, thumbKey] = await Promise.all([
      this.uploadSourceImage(imageId, image),
      this.uploadPublicImage(imageId, image),
      this.uploadGalleryImage(imageId, image),
      this.uploadThumbImage(imageId, image),
    ]);

    return {
      sourceKey,
      publicKey,
      galleryKey,
      thumbKey,
    };
  }

  async deleteImage(imageId: string, imageFormat: ImageFormat) {
    await Promise.all([
      this.deleteSourceImage(imageId, imageFormat),
      this.deletePublicImage(imageId),
      this.deleteGalleryImage(imageId),
      this.deleteThumbImage(imageId),
    ]);

    return imageId;
  }
}
