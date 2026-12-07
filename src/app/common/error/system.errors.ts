import { DOMAIN_ERROR_TYPES, ErrorDefinition } from './error.types';

export const SYSTEM_ERRORS = {
  INTERNAL_ERROR: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Internal server error',
  },
  DATABASE_ERROR: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Database error',
  },
} as const satisfies Record<string, ErrorDefinition>;
