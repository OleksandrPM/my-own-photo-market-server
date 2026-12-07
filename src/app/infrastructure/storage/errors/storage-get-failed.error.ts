import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type Params = {
  key: string;
  cause?: unknown;
};

export class StorageGetFailedError extends AppError {
  constructor({ key, cause }: Params) {
    super(
      ERROR_CODES.STORAGE_GET_FAILED,
      `Failed to retrieve storage object "${key}"`,
      {
        cause,
      },
    );
  }
}
