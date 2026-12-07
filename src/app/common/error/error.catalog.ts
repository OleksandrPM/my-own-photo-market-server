import { TAG_ERRORS } from 'src/app/product/tag/errors/tag-errors';
import { COMMON_ERRORS } from './common-errors';
import { ErrorDefinition } from './error.types';
import { SYSTEM_ERRORS } from './system.errors';
import { PROFILE_ERRORS } from 'src/app/product/profile/errors/profile.errors';
import { STORAGE_ERRORS } from 'src/app/infrastructure/storage/errors/storage.errors';
import { AUTH_ERRORS } from 'src/app/system/auth/errors/auth.errors';

export const ERROR_CATALOG = {
  ...COMMON_ERRORS,
  ...SYSTEM_ERRORS,
  ...STORAGE_ERRORS,
  ...AUTH_ERRORS,
  ...PROFILE_ERRORS,
  ...TAG_ERRORS,
} as const satisfies Record<string, ErrorDefinition>;

export type AppErrorCode = keyof typeof ERROR_CATALOG;

export const ERROR_CODES = Object.fromEntries(
  Object.keys(ERROR_CATALOG).map((key) => [key, key]),
) as { readonly [K in AppErrorCode]: K };
