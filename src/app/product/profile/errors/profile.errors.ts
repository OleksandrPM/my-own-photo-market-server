import {
  DOMAIN_ERROR_TYPES,
  ErrorDefinition,
} from 'src/app/common/error/error.types';

export const PROFILE_ERRORS = {
  PROFILE_ALREADY_EXISTS: {
    type: DOMAIN_ERROR_TYPES.CONFLICT,
    defaultMessage: 'Profile with the same email already exists',
  },
  PROFILE_NOT_FOUND: {
    type: DOMAIN_ERROR_TYPES.NOT_FOUND,
    defaultMessage: 'Profile not found',
  },
  PROFILE_INVALID_PASSWORD: {
    type: DOMAIN_ERROR_TYPES.VALIDATION,
    defaultMessage: 'Invalid password',
  },
} as const satisfies Record<string, ErrorDefinition>;
