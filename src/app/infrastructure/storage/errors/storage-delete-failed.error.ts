import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type Params = {
  key: string;
  cause?: unknown;
};

export class StorageDeleteFailedError extends AppError {
  constructor({ key, cause }: Params) {
    super(
      ERROR_CODES.STORAGE_DELETE_FAILED,
      `Failed to delete storage object "${key}"`,
      {
        cause,
      },
    );
  }
}
