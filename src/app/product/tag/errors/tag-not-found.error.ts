import { DomainError } from 'src/app/common/error/domain-error';
import { TAG_ERROR_CODES, TagErrorCode } from './tag-error-codes';
import { TagState } from '../tag.types';
import { HttpStatus } from '@nestjs/common';

type TagLookup = {
  id?: TagState['id'];
  name?: TagState['name'];
};

export class TagNotFoundError extends DomainError<TagErrorCode> {
  readonly status = HttpStatus.NOT_FOUND;
  readonly code = TAG_ERROR_CODES.NOT_FOUND;

  constructor({ id, name }: TagLookup) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      name !== undefined ? `name="${name}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(details ? `Tag not found (${details})` : 'Tag not found');
  }
}
