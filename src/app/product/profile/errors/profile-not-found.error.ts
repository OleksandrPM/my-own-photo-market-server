import { AppError } from 'src/app/common/error/app.error';
import { ProfileState } from '../profile.types';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type ProfileLookup = {
  id?: ProfileState['id'];
  email?: ProfileState['email'];
};

export class ProfileNotFoundError extends AppError {
  constructor({ id, email }: ProfileLookup) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      email !== undefined ? `email="${email}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(
      ERROR_CODES.PROFILE_NOT_FOUND,
      details ? `Profile not found (${details})` : 'Profile not found',
    );
  }
}
