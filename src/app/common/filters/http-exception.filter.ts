import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  ERROR_CODES,
  ErrorCode,
  HttpErrorResponse,
  PostgresErrorCode,
} from 'src/types/error.types';
import { QueryFailedError } from 'typeorm';

export const HTTP_STATUS_TO_ERROR_CODE: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODES.CONFLICT,
  [HttpStatus.INTERNAL_SERVER_ERROR]: ERROR_CODES.INTERNAL_ERROR,
};

const DEFAULT_ERROR_MESSAGE = 'Something went wrong';
const DEFAULT_FALLBACK_MESSAGE = 'Unexpected error';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  private readonly errorCodeSet = new Set(Object.values(ERROR_CODES));

  private isErrorCode(value: unknown): value is ErrorCode {
    return (
      typeof value === 'string' && this.errorCodeSet.has(value as ErrorCode)
    );
  }

  private getPostgresPayload(exception: QueryFailedError): {
    status: number;
    message: string;
    code: ErrorCode;
  } {
    const driverError = exception.driverError as {
      code?: string;
      column?: string;
    };

    switch (driverError.code) {
      case PostgresErrorCode.UniqueViolation:
        return {
          status: HttpStatus.CONFLICT,
          message: 'Resource already exists',
          code: ERROR_CODES.CONFLICT,
        };

      case PostgresErrorCode.ForeignKeyViolation:
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Invalid reference',
          code: ERROR_CODES.BAD_REQUEST,
        };

      case PostgresErrorCode.NotNullViolation:
        return {
          status: HttpStatus.BAD_REQUEST,
          message: `${driverError.column} cannot be null`,
          code: ERROR_CODES.BAD_REQUEST,
        };

      case PostgresErrorCode.CheckViolation:
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Constraint validation failed',
          code: ERROR_CODES.VALIDATION_ERROR,
        };

      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: DEFAULT_ERROR_MESSAGE,
          code: ERROR_CODES.INTERNAL_ERROR,
        };
    }
  }

  private getHttpPayload(exception: HttpException): {
    status: number;
    message: string;
    code: ErrorCode;
  } {
    const status = exception.getStatus();
    const response = exception.getResponse();

    if (typeof response === 'object' && response !== null) {
      const r = response as HttpErrorResponse;

      return {
        message: Array.isArray(r.message)
          ? (r.message[0] ?? DEFAULT_FALLBACK_MESSAGE)
          : (r.message ?? DEFAULT_FALLBACK_MESSAGE),
        code: this.isErrorCode(r.code)
          ? r.code
          : (HTTP_STATUS_TO_ERROR_CODE[status] ?? ERROR_CODES.INTERNAL_ERROR),
        status,
      };
    }

    return {
      status,
      message:
        typeof response === 'string' ? response : DEFAULT_FALLBACK_MESSAGE,
      code: HTTP_STATUS_TO_ERROR_CODE[status] ?? ERROR_CODES.INTERNAL_ERROR,
    };
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();

    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let status: number;
    let message: string;
    let code: ErrorCode;

    if (exception instanceof QueryFailedError) {
      ({ status, message, code } = this.getPostgresPayload(exception));
    } else if (exception instanceof HttpException) {
      ({ status, message, code } = this.getHttpPayload(exception));
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = DEFAULT_ERROR_MESSAGE;
      code = ERROR_CODES.INTERNAL_ERROR;
    }

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${status} ${message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${status} ${message}`,
      );
    }

    response.status(status).json({
      statusCode: status,
      code,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
