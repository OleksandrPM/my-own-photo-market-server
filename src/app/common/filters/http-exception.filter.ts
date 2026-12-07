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
  DOMAIN_ERROR_TYPES,
  DomainErrorType,
} from 'src/app/common/error/error.types';
import { QueryFailedError } from 'typeorm';
import { mapTypeOrmErrorToAppError } from 'src/app/infrastructure/data/database/errors/database-error.mapper';
import { ErrorResponseDto } from '../error/dto/error-response.dto';
import {
  AppErrorCode,
  ERROR_CATALOG,
  ERROR_CODES,
} from '../error/error.catalog';
import { AppError } from '../error/app.error';

interface ErrorPayload {
  status: HttpStatus;
  code: AppErrorCode;
  message: string;
}

interface HttpErrorResponse {
  message?: string | string[];
  code?: string;
}

// 1. Mapping of domain error types to HTTP status codes
const DOMAIN_TYPE_TO_HTTP_STATUS: Record<DomainErrorType, HttpStatus> = {
  [DOMAIN_ERROR_TYPES.NOT_FOUND]: HttpStatus.NOT_FOUND,
  [DOMAIN_ERROR_TYPES.CONFLICT]: HttpStatus.CONFLICT,
  [DOMAIN_ERROR_TYPES.VALIDATION]: HttpStatus.BAD_REQUEST,
  [DOMAIN_ERROR_TYPES.FORBIDDEN]: HttpStatus.FORBIDDEN,
  [DOMAIN_ERROR_TYPES.UNAUTHORIZED]: HttpStatus.UNAUTHORIZED,
  [DOMAIN_ERROR_TYPES.INTERNAL]: HttpStatus.INTERNAL_SERVER_ERROR,
};

// 2. Mapping of standard HTTP status codes to error codes from the Unified Catalog
const HTTP_STATUS_TO_ERROR_CODE: Partial<Record<number, AppErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODES.CONFLICT,
  [HttpStatus.INTERNAL_SERVER_ERROR]: ERROR_CODES.INTERNAL_ERROR,
};

const DEFAULT_FALLBACK_MESSAGE = 'Unexpected error';

function isAppErrorCode(code: unknown): code is AppErrorCode {
  return typeof code === 'string' && code in ERROR_CATALOG;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  private getAppErrorPayload(exception: AppError): ErrorPayload {
    return {
      status: DOMAIN_TYPE_TO_HTTP_STATUS[exception.type],
      code: exception.code,
      message: exception.message,
    };
  }

  private getHttpPayload(exception: HttpException): ErrorPayload {
    const status = exception.getStatus();
    const response = exception.getResponse();
    const defaultCode =
      HTTP_STATUS_TO_ERROR_CODE[status] ?? ERROR_CODES.INTERNAL_ERROR;

    if (typeof response === 'object' && response !== null) {
      const r = response as HttpErrorResponse;

      return {
        status,
        message: Array.isArray(r.message)
          ? (r.message[0] ?? DEFAULT_FALLBACK_MESSAGE)
          : (r.message ?? DEFAULT_FALLBACK_MESSAGE),
        code: isAppErrorCode(r.code) ? r.code : defaultCode,
      };
    }

    return {
      status,
      message:
        typeof response === 'string' ? response : DEFAULT_FALLBACK_MESSAGE,
      code: defaultCode,
    };
  }

  private formatErrorStack(exception: unknown): string | undefined {
    if (!(exception instanceof Error)) {
      return typeof exception === 'string'
        ? exception
        : JSON.stringify(exception);
    }

    const stacks: string[] = [];
    let current: unknown = exception;
    const seen = new Set<unknown>(); // Defence against circular references

    while (current instanceof Error && !seen.has(current)) {
      seen.add(current);
      stacks.push(current.stack ?? `${current.name}: ${current.message}`);
      current = current.cause;
    }

    if (current !== undefined && !(current instanceof Error)) {
      stacks.push(
        `Caused by: ${typeof current === 'string' ? current : JSON.stringify(current)}`,
      );
    }

    return stacks.join('\nCaused by: ');
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let payload: ErrorPayload;
    let resolvedException: unknown = exception;

    if (exception instanceof AppError) {
      payload = this.getAppErrorPayload(exception);
    } else if (exception instanceof QueryFailedError) {
      const appError = mapTypeOrmErrorToAppError(exception);
      resolvedException = appError;
      payload = this.getAppErrorPayload(appError);
    } else if (exception instanceof HttpException) {
      payload = this.getHttpPayload(exception);
    } else {
      // Default case for unhandled exceptions
      payload = {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        code: ERROR_CODES.INTERNAL_ERROR,
        message: ERROR_CATALOG.INTERNAL_ERROR.defaultMessage,
      };
    }

    if (payload.status >= 500) {
      const internalMessage =
        resolvedException instanceof Error
          ? resolvedException.message
          : payload.message;

      this.logger.error(
        `${request.method} ${request.url} - ${payload.status} [${payload.code}] ${internalMessage}`,
        this.formatErrorStack(resolvedException),
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${payload.status} [${payload.code}] ${payload.message}`,
      );
    }

    const errorResponse: ErrorResponseDto = {
      statusCode: payload.status,
      code: payload.code,
      message: payload.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(payload.status).json(errorResponse);
  }
}
