import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class StorageObjectNotFoundError extends AppError {
  constructor(key: string, { cause }: { cause: unknown }) {
    super(
      ERROR_CODES.STORAGE_OBJECT_NOT_FOUND,
      `Storage object "${key}" was not found`,
      { cause },
    );
  }
}
