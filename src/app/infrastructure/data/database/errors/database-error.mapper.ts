import { QueryFailedError } from 'typeorm';
import { PostgresErrorCode } from './postgres-error-codes';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';
import { AppError } from 'src/app/common/error/app.error';

interface PostgresDriverError {
  code?: string;
  column?: string;
}

export function mapTypeOrmErrorToAppError(
  exception: QueryFailedError,
): AppError {
  const driverError = (exception.driverError ?? {}) as PostgresDriverError;
  const options: ErrorOptions = { cause: exception };

  switch (driverError.code) {
    case PostgresErrorCode.UniqueViolation:
      return new AppError(
        ERROR_CODES.CONFLICT,
        'Resource already exists',
        options,
      );

    case PostgresErrorCode.ForeignKeyViolation:
      return new AppError(
        ERROR_CODES.BAD_REQUEST,
        'Invalid reference',
        options,
      );

    case PostgresErrorCode.NotNullViolation:
      return new AppError(
        ERROR_CODES.BAD_REQUEST,
        `${driverError.column ?? 'Field'} cannot be null`,
        options,
      );

    case PostgresErrorCode.CheckViolation:
      return new AppError(
        ERROR_CODES.BAD_REQUEST,
        'Constraint validation failed',
        options,
      );

    default:
      return new AppError(ERROR_CODES.DATABASE_ERROR, undefined, options);
  }
}
