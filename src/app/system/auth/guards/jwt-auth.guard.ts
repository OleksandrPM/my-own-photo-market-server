import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt-access') {
  override handleRequest<TUser = any>(
    err: unknown,
    user: TUser | false,
    info: unknown,
  ): TUser {
    if (err instanceof AppError) {
      throw err;
    }

    if (err || !user) {
      // Check if the error is a TokenExpiredError and throw a specific AppError for it
      if (info instanceof Error && info.name === 'TokenExpiredError') {
        throw new AppError(
          ERROR_CODES.AUTH_ACCESS_TOKEN_EXPIRED,
          'Access token has expired',
        );
      }

      throw new AppError(
        ERROR_CODES.UNAUTHORIZED,
        info instanceof Error
          ? info.message
          : 'Invalid or missing access token',
      );
    }

    return user;
  }
}
