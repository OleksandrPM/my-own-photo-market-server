import { DEFAULT_IMAGE_WATERMARK } from 'src/app/common/image-processing/image-processing.constants';
import {
  ImageFit,
  ImageFormat,
  ImagePreset,
} from 'src/app/common/image-processing/image-processing.types';
import { ImageVariant } from './image-storage.types';

export const IMAGE_PRESETS = {
  [ImageVariant.AVATAR]: {
    width: 256,
    fit: ImageFit.COVER,
    quality: 80,
    format: ImageFormat.WEBP,
  },

  [ImageVariant.PUBLIC]: {
    width: 1920,
    quality: 82,
    format: ImageFormat.WEBP,
    watermarkImage: DEFAULT_IMAGE_WATERMARK,
  },

  [ImageVariant.GALLERY]: {
    width: 1024,
    quality: 78,
    format: ImageFormat.WEBP,
    watermarkImage: DEFAULT_IMAGE_WATERMARK,
  },

  [ImageVariant.THUMB]: {
    width: 384,
    height: 384,
    fit: ImageFit.COVER,
    quality: 75,
    format: ImageFormat.WEBP,
  },
} satisfies Partial<Record<ImageVariant, ImagePreset>>;

export type ImagePresetName = keyof typeof IMAGE_PRESETS;
