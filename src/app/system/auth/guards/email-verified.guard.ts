import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';
import { AuthenticatedRequest } from '../auth.types';

@Injectable()
export class EmailVerifiedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'User not authenticated');
    }

    if (!user.isVerified) {
      throw new AppError(ERROR_CODES.AUTH_EMAIL_NOT_VERIFIED);
    }

    return true;
  }
}
