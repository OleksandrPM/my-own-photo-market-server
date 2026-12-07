import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type Params = {
  key: string;
  cause?: unknown;
};

export class StorageUploadFailedError extends AppError {
  constructor({ key, cause }: Params) {
    super(
      ERROR_CODES.STORAGE_UPLOAD_FAILED,
      `Failed to upload storage object "${key}"`,
      {
        cause,
      },
    );
  }
}
