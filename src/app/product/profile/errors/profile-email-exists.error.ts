import { HttpStatus } from '@nestjs/common';
import { DomainError } from 'src/app/common/error/domain-error';
import { PROFILE_ERROR_CODES, ProfileErrorCode } from './profile-error-codes';

export class ProfileEmailAlreadyExistsError extends DomainError<ProfileErrorCode> {
  readonly status = HttpStatus.CONFLICT;
  readonly code = PROFILE_ERROR_CODES.EMAIL_ALREADY_EXISTS;

  constructor(email: string) {
    super(`Profile with email "${email}" already exists`);
  }
}
