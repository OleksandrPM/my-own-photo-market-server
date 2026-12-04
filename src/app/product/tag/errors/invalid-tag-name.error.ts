import { HttpStatus } from '@nestjs/common';
import { DomainError } from 'src/app/common/error/domain-error';
import { TAG_ERROR_CODES, TagErrorCode } from './tag-error-codes';

export class InvalidTagNameError extends DomainError<TagErrorCode> {
  readonly status = HttpStatus.BAD_REQUEST;
  readonly code = TAG_ERROR_CODES.INVALID_NAME;

  constructor(tagName: string, reason?: string) {
    super(
      reason
        ? `Invalid tag "${tagName}": ${reason}`
        : `Invalid tag "${tagName}"`,
    );
  }
}
