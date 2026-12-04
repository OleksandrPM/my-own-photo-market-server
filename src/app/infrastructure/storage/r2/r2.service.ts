import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StorageConfigurationError } from '../errors/storage-configuration.error';
import { StorageInvalidKeyError } from '../errors/storage-invalid-key.error';
import { StorageUploadFailedError } from '../errors/storage-upload-failed.error';
import { StorageObjectNotFoundError } from '../errors/storage-object-not-found.error';
import { StorageDeleteFailedError } from '../errors/storage-delete-failed.error';
import { StorageSignedUrlFailedError } from '../errors/storage-signed-url-failed.error';
import { StorageGetFailedError } from '../errors/storage-get-failed.error';

@Injectable()
export class R2Service {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly cdnBaseUrl: string;

  constructor(private readonly config: ConfigService) {
    const accountId = this.config.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = this.config.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('R2_SECRET_ACCESS_KEY');
    const bucket = this.config.get<string>('R2_BUCKET');
    const cdnBaseUrl = this.config.get<string>('R2_CDN_URL');

    if (
      !accountId ||
      !accessKeyId ||
      !secretAccessKey ||
      !bucket ||
      !cdnBaseUrl
    ) {
      throw new StorageConfigurationError();
    }

    this.bucket = bucket;
    this.cdnBaseUrl = cdnBaseUrl;
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  private validateKey(key: string): void {
    if (!key || key.includes('..')) {
      throw new StorageInvalidKeyError(key);
    }
  }

  private isObjectNotFound(error: unknown): boolean {
    return error instanceof S3ServiceException && error.name === 'NoSuchKey';
  }

  async uploadObject(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType: string,
  ): Promise<string> {
    this.validateKey(key);

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000',
        }),
      );

      return key;
    } catch (error) {
      throw new StorageUploadFailedError({ key, cause: error });
    }
  }

  async getObject(key: string) {
    this.validateKey(key);

    try {
      const res = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return {
        stream: res.Body as NodeJS.ReadableStream,
        contentType: res.ContentType,
        contentLength: res.ContentLength,
      };
    } catch (cause) {
      if (this.isObjectNotFound(cause)) {
        throw new StorageObjectNotFoundError(key, { cause });
      }

      throw new StorageGetFailedError({
        key,
        cause,
      });
    }
  }

  async deleteObject(key: string): Promise<string> {
    this.validateKey(key);

    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return key;
    } catch (cause) {
      throw new StorageDeleteFailedError({
        key,
        cause,
      });
    }
  }

  async createSignedUrl(
    key: string,
    expiresInSeconds: number,
  ): Promise<string> {
    this.validateKey(key);

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      return await getSignedUrl(this.client, command, {
        expiresIn: expiresInSeconds,
      });
    } catch (cause) {
      throw new StorageSignedUrlFailedError({
        key,
        cause,
      });
    }
  }

  getPublicUrl(key: string): string {
    this.validateKey(key);

    return `${this.cdnBaseUrl}/${key}`;
  }
}
