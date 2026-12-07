import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

export class ProfileEmailAlreadyExistsError extends AppError {
  constructor(email: string) {
    super(
      ERROR_CODES.PROFILE_ALREADY_EXISTS,
      `Profile with email "${email}" already exists`,
    );
  }
}
