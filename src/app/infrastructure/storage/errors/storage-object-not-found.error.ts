import { DomainError } from 'src/app/common/error/domain-error';
import { STORAGE_ERROR_CODES, StorageErrorCode } from './storage-error-codes';
import { HttpStatus } from '@nestjs/common';

export class StorageObjectNotFoundError extends DomainError<StorageErrorCode> {
  readonly status = HttpStatus.NOT_FOUND;
  readonly code = STORAGE_ERROR_CODES.OBJECT_NOT_FOUND;

  constructor(key: string, { cause }: { cause: unknown }) {
    super(`Storage object "${key}" was not found`, { cause });
  }
}
