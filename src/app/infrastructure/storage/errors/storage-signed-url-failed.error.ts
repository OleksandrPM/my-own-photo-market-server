import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type Params = {
  key: string;
  cause?: unknown;
};

export class StorageSignedUrlFailedError extends AppError {
  constructor({ key, cause }: Params) {
    super(
      ERROR_CODES.STORAGE_SIGNED_URL_FAILED,
      `Failed to create signed URL for storage object "${key}"`,
      {
        cause,
      },
    );
  }
}
