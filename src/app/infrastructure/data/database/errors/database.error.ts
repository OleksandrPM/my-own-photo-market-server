import { HttpStatus } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { PostgresErrorCode } from './postgres-error-codes';
import { COMMON_ERROR_CODES } from 'src/app/common/error/common-error-codes';

interface PostgresDriverError {
  code?: string;
  column?: string;
}

const DEFAULT_ERROR_MESSAGE = 'Something went wrong';

export class DatabaseError extends Error {
  public readonly status: HttpStatus;
  public readonly code: string;

  constructor(status: HttpStatus, message: string, code: string) {
    super(message);
    this.status = status;
    this.code = code;
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }

  public static fromTypeOrmError(exception: QueryFailedError): DatabaseError {
    const driverError = exception.driverError as PostgresDriverError;

    switch (driverError.code) {
      case PostgresErrorCode.UniqueViolation:
        return new DatabaseError(
          HttpStatus.CONFLICT,
          'Resource already exists',
          COMMON_ERROR_CODES.CONFLICT,
        );

      case PostgresErrorCode.ForeignKeyViolation:
        return new DatabaseError(
          HttpStatus.BAD_REQUEST,
          'Invalid reference',
          COMMON_ERROR_CODES.BAD_REQUEST,
        );

      case PostgresErrorCode.NotNullViolation:
        return new DatabaseError(
          HttpStatus.BAD_REQUEST,
          `${driverError.column ?? 'Field'} cannot be null`,
          COMMON_ERROR_CODES.BAD_REQUEST,
        );

      case PostgresErrorCode.CheckViolation:
        return new DatabaseError(
          HttpStatus.BAD_REQUEST,
          'Constraint validation failed',
          COMMON_ERROR_CODES.VALIDATION_ERROR,
        );

      default:
        return new DatabaseError(
          HttpStatus.INTERNAL_SERVER_ERROR,
          DEFAULT_ERROR_MESSAGE,
          COMMON_ERROR_CODES.INTERNAL_ERROR,
        );
    }
  }
}
