import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class StorageInvalidKeyError extends AppError {
  constructor(key: string) {
    super(ERROR_CODES.STORAGE_INVALID_KEY, `Storage key "${key}" is invalid`);
  }
}
