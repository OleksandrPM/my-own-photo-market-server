import { DOMAIN_ERROR_TYPES, ErrorDefinition } from './error.types';

export const COMMON_ERRORS = {
  BAD_REQUEST: {
    type: DOMAIN_ERROR_TYPES.VALIDATION,
    defaultMessage: 'Bad request',
  },
  UNAUTHORIZED: {
    type: DOMAIN_ERROR_TYPES.UNAUTHORIZED,
    defaultMessage: 'Unauthorized',
  },
  FORBIDDEN: {
    type: DOMAIN_ERROR_TYPES.FORBIDDEN,
    defaultMessage: 'Forbidden',
  },
  NOT_FOUND: {
    type: DOMAIN_ERROR_TYPES.NOT_FOUND,
    defaultMessage: 'Not found',
  },
  CONFLICT: {
    type: DOMAIN_ERROR_TYPES.CONFLICT,
    defaultMessage: 'Conflict',
  },
} as const satisfies Record<string, ErrorDefinition>;
