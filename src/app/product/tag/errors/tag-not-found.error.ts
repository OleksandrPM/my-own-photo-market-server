import { AppError } from 'src/app/common/error/app.error';
import { TagState } from '../tag.types';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

type TagLookup = {
  id?: TagState['id'];
  name?: TagState['name'];
};

export class TagNotFoundError extends AppError {
  constructor({ id, name }: TagLookup = {}) {
    const details = [
      id !== undefined ? `id=${id}` : null,
      name !== undefined ? `name="${name}"` : null,
    ]
      .filter(Boolean)
      .join(', ');

    super(
      ERROR_CODES.TAG_NOT_FOUND,
      details ? `Tag not found (${details})` : 'Tag not found',
    );
  }
}
