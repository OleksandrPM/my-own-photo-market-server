import {
  DOMAIN_ERROR_TYPES,
  ErrorDefinition,
} from 'src/app/common/error/error.types';

export const STORAGE_ERRORS = {
  STORAGE_INVALID_KEY: {
    type: DOMAIN_ERROR_TYPES.VALIDATION,
    defaultMessage: 'Invalid storage key',
  },
  STORAGE_OBJECT_NOT_FOUND: {
    type: DOMAIN_ERROR_TYPES.NOT_FOUND,
    defaultMessage: 'Storage object not found',
  },
  STORAGE_UPLOAD_FAILED: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Failed to upload storage object',
  },
  STORAGE_DELETE_FAILED: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Failed to delete storage object',
  },
  STORAGE_SIGNED_URL_FAILED: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Failed to generate signed URL',
  },
  STORAGE_GET_FAILED: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Failed to get storage object',
  },
  STORAGE_CONFIGURATION_ERROR: {
    type: DOMAIN_ERROR_TYPES.INTERNAL,
    defaultMessage: 'Storage service is not configured properly',
  },
} as const satisfies Record<string, ErrorDefinition>;
