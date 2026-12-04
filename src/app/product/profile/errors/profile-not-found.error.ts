import { DomainError } from 'src/app/common/error/domain-error';
import { ProfileState } from '../profile.types';
import { PROFILE_ERROR_CODES, ProfileErrorCode } from './profile-error-codes';
import { HttpStatus } from '@nestjs/common';

type ProfileLookup = {
  id?: ProfileState['id'];
  email?: ProfileState['email'];
};

export class ProfileNotFoundError extends DomainError<ProfileErrorCode> {
  readonly status = HttpStatus.NOT_FOUND;
  readonly code = PROFILE_ERROR_CODES.NOT_FOUND;

  constructor({ id, email }: ProfileLookup) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      email !== undefined ? `email="${email}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(details ? `Profile not found (${details})` : 'Profile not found');
  }
}
