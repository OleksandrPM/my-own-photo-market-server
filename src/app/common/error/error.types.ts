export const DOMAIN_ERROR_TYPES = {
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION: 'VALIDATION',
  FORBIDDEN: 'FORBIDDEN',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INTERNAL: 'INTERNAL',
} as const;

export type DomainErrorType =
  (typeof DOMAIN_ERROR_TYPES)[keyof typeof DOMAIN_ERROR_TYPES];

export interface ErrorDefinition {
  readonly type: DomainErrorType;
  readonly defaultMessage: string;
}
