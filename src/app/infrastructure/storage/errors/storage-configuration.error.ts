import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class StorageConfigurationError extends AppError {
  constructor() {
    super(
      ERROR_CODES.STORAGE_CONFIGURATION_ERROR,
      'Storage service is not configured properly',
    );
  }
}
