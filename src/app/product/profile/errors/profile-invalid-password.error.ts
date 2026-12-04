import { HttpStatus } from '@nestjs/common';
import { ProfileState } from '../profile.types';
import { PROFILE_ERROR_CODES, ProfileErrorCode } from './profile-error-codes';
import { DomainError } from 'src/app/common/error/domain-error';

type ProfileLookup = {
  id?: ProfileState['id'];
  email?: ProfileState['email'];
};

export class ProfileInvalidPasswordError extends DomainError<ProfileErrorCode> {
  readonly status = HttpStatus.UNAUTHORIZED;
  readonly code = PROFILE_ERROR_CODES.INVALID_PASSWORD;

  constructor({ id, email }: ProfileLookup) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      email !== undefined ? `email="${email}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(
      details
        ? `Profile password is invalid (${details})`
        : 'Profile password is invalid',
    );
  }
}
