import {
  DOMAIN_ERROR_TYPES,
  ErrorDefinition,
} from 'src/app/common/error/error.types';

export const TAG_ERRORS = {
  TAG_ALREADY_EXISTS: {
    type: DOMAIN_ERROR_TYPES.CONFLICT,
    defaultMessage: 'Tag with the same name already exists',
  },
  TAG_NOT_FOUND: {
    type: DOMAIN_ERROR_TYPES.NOT_FOUND,
    defaultMessage: 'Tag not found',
  },
  TAG_INVALID_NAME: {
    type: DOMAIN_ERROR_TYPES.VALIDATION,
    defaultMessage: 'Invalid tag name',
  },
} as const satisfies Record<string, ErrorDefinition>;
