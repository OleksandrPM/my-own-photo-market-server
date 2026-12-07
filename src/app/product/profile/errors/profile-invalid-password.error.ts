import { AppError } from 'src/app/common/error/app.error';
import { ProfileState } from '../profile.types';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type ProfileLookup = {
  id?: ProfileState['id'];
  email?: ProfileState['email'];
};

export class ProfileInvalidPasswordError extends AppError {
  constructor({ id, email }: ProfileLookup) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      email !== undefined ? `email="${email}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(
      ERROR_CODES.PROFILE_INVALID_PASSWORD,
      details
        ? `Profile password is invalid (${details})`
        : 'Profile password is invalid',
    );
  }
}
