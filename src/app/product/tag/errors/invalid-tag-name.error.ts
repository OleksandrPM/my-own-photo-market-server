import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class InvalidTagNameError extends AppError {
  constructor(tagName: string, reason?: string) {
    super(
      ERROR_CODES.TAG_INVALID_NAME,
      reason
        ? `Invalid tag "${tagName}": ${reason}`
        : `Invalid tag "${tagName}"`,
    );
  }
}
