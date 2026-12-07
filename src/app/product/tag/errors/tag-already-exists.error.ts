import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class TagAlreadyExistsError extends AppError {
  constructor(tagName: string) {
    super(ERROR_CODES.TAG_ALREADY_EXISTS, `Tag "${tagName}" already exists`);
  }
}
