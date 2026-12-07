import {
  DOMAIN_ERROR_TYPES,
  ErrorDefinition,
} from 'src/app/common/error/error.types';

export const AUTH_ERRORS = {
  AUTH_INVALID_CREDENTIALS: {
    type: DOMAIN_ERROR_TYPES.UNAUTHORIZED,
    defaultMessage: 'Invalid credentials',
  },
  AUTH_INVALID_CSRF_TOKEN: {
    type: DOMAIN_ERROR_TYPES.FORBIDDEN,
    defaultMessage: 'Invalid or missing CSRF token',
  },
  AUTH_EMAIL_NOT_VERIFIED: {
    type: DOMAIN_ERROR_TYPES.FORBIDDEN,
    defaultMessage: 'Email is not verified',
  },
  AUTH_ACCESS_TOKEN_EXPIRED: {
    type: DOMAIN_ERROR_TYPES.UNAUTHORIZED,
    defaultMessage: 'Access token has expired',
  },
} as const satisfies Record<string, ErrorDefinition>;
