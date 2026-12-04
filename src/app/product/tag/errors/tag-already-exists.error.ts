import { HttpStatus } from '@nestjs/common';
import { DomainError } from 'src/app/common/error/domain-error';
import { TAG_ERROR_CODES, TagErrorCode } from './tag-error-codes';

export class TagAlreadyExistsError extends DomainError<TagErrorCode> {
  readonly status = HttpStatus.CONFLICT;
  readonly code = TAG_ERROR_CODES.ALREADY_EXISTS;

  constructor(tagName: string) {
    super(`Tag "${tagName}" already exists`);
  }
}
