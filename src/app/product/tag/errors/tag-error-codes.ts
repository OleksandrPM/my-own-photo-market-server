export const TAG_ERROR_CODES = {
  ALREADY_EXISTS: 'TAG_ALREADY_EXISTS',
  INVALID_NAME: 'TAG_INVALID_NAME',
  NOT_FOUND: 'TAG_NOT_FOUND',
} as const;

export type TagErrorCode =
  (typeof TAG_ERROR_CODES)[keyof typeof TAG_ERROR_CODES];
