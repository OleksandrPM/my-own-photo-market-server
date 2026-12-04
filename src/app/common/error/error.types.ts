import { HttpStatus } from '@nestjs/common';
import { COMMON_ERROR_CODES } from './common-error-codes';

export type ErrorCode = string;

export type CommonErrorCode =
  (typeof COMMON_ERROR_CODES)[keyof typeof COMMON_ERROR_CODES];

export interface ErrorResponse {
  statusCode: number;
  code: ErrorCode;
  message: string;
  path: string;
  timestamp: string;
}

export interface ErrorPayload {
  status: HttpStatus;
  message: string;
  code: ErrorCode;
}

export interface HttpErrorResponse {
  message?: string | string[];
  code?: ErrorCode;
}
