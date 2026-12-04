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
  CommonErrorCode,
  ErrorPayload,
  ErrorResponse,
  HttpErrorResponse,
} from 'src/app/common/error/error.types';
import { QueryFailedError } from 'typeorm';
import { DomainError } from '../error/domain-error';
import { COMMON_ERROR_CODES } from '../error/common-error-codes';
import { DatabaseError } from 'src/app/infrastructure/data/database/errors/database.error';

const HTTP_STATUS_TO_ERROR_CODE: Partial<Record<number, CommonErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: COMMON_ERROR_CODES.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: COMMON_ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: COMMON_ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: COMMON_ERROR_CODES.NOT_FOUND,
  [HttpStatus.CONFLICT]: COMMON_ERROR_CODES.CONFLICT,
  [HttpStatus.INTERNAL_SERVER_ERROR]: COMMON_ERROR_CODES.INTERNAL_ERROR,
};

const DEFAULT_ERROR_MESSAGE = 'Something went wrong';
const DEFAULT_FALLBACK_MESSAGE = 'Unexpected error';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  private getHttpPayload(exception: HttpException): ErrorPayload {
    const status = exception.getStatus();
    const response = exception.getResponse();

    if (typeof response === 'object' && response !== null) {
      const r = response as HttpErrorResponse;

      return {
        status,
        message: Array.isArray(r.message)
          ? (r.message[0] ?? DEFAULT_FALLBACK_MESSAGE)
          : (r.message ?? DEFAULT_FALLBACK_MESSAGE),
        code:
          typeof r.code === 'string'
            ? r.code
            : (HTTP_STATUS_TO_ERROR_CODE[status] ??
              COMMON_ERROR_CODES.INTERNAL_ERROR),
      };
    }

    return {
      status,
      message:
        typeof response === 'string' ? response : DEFAULT_FALLBACK_MESSAGE,
      code:
        HTTP_STATUS_TO_ERROR_CODE[status] ?? COMMON_ERROR_CODES.INTERNAL_ERROR,
    };
  }

  private getPostgresPayload(exception: QueryFailedError): ErrorPayload {
    const dbError = DatabaseError.fromTypeOrmError(exception);

    return {
      status: dbError.status,
      message: dbError.message,
      code: dbError.code,
    };
  }

  private getDomainPayload(exception: DomainError): ErrorPayload {
    return {
      status: exception.status,
      message: exception.message,
      code: exception.code,
    };
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();

    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let payload: ErrorPayload;

    if (exception instanceof DomainError) {
      payload = this.getDomainPayload(exception);
    } else if (exception instanceof QueryFailedError) {
      payload = this.getPostgresPayload(exception);
    } else if (exception instanceof HttpException) {
      payload = this.getHttpPayload(exception);
    } else {
      payload = {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: DEFAULT_ERROR_MESSAGE,
        code: COMMON_ERROR_CODES.INTERNAL_ERROR,
      };
    }

    if (payload.status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${payload.status} ${payload.message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${payload.status} ${payload.message}`,
      );
    }

    const errorResponse: ErrorResponse = {
      statusCode: payload.status,
      code: payload.code,
      message: payload.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(payload.status).json(errorResponse);
  }
}
