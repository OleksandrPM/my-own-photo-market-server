import { DomainError } from 'src/app/common/error/domain-error';
import { STORAGE_ERROR_CODES, StorageErrorCode } from './storage-error-codes';
import { HttpStatus } from '@nestjs/common';

type Params = {
  key: string;
  cause?: unknown;
};

export class StorageUploadFailedError extends DomainError<StorageErrorCode> {
  readonly status = HttpStatus.INTERNAL_SERVER_ERROR;
  readonly code = STORAGE_ERROR_CODES.UPLOAD_FAILED;

  constructor({ key, cause }: Params) {
    super(`Failed to upload storage object "${key}"`, {
      cause,
    });
  }
}
