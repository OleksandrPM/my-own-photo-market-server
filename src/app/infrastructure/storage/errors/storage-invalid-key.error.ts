import { DomainError } from 'src/app/common/error/domain-error';
import { STORAGE_ERROR_CODES, StorageErrorCode } from './storage-error-codes';
import { HttpStatus } from '@nestjs/common';

export class StorageInvalidKeyError extends DomainError<StorageErrorCode> {
  readonly status = HttpStatus.BAD_REQUEST;
  readonly code = STORAGE_ERROR_CODES.INVALID_KEY;

  constructor(key: string) {
    super(`Storage key "${key}" is invalid`);
  }
}
