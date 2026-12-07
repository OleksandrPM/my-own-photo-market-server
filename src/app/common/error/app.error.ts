import { AppErrorCode, ERROR_CATALOG } from './error.catalog';
import { DomainErrorType } from './error.types';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly type: DomainErrorType;

  constructor(
    code: AppErrorCode,
    customMessage?: string,
    options?: ErrorOptions,
  ) {
    const definition = ERROR_CATALOG[code];
    super(customMessage ?? definition.defaultMessage, options);

    this.name = 'AppError';
    this.code = code;
    this.type = definition.type;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
