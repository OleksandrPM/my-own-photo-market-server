import { DomainError } from 'src/app/common/error/domain-error';
import { STORAGE_ERROR_CODES, StorageErrorCode } from './storage-error-codes';
import { HttpStatus } from '@nestjs/common';

export class StorageConfigurationError extends DomainError<StorageErrorCode> {
  readonly status = HttpStatus.INTERNAL_SERVER_ERROR;
  readonly code = STORAGE_ERROR_CODES.CONFIGURATION_ERROR;

  constructor() {
    super('Storage service is not configured properly');
  }
}
