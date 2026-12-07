import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';

@Injectable()
export class SelfOnlyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();

    // Check if the user is authenticated
    if (!req.user) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'Authentication required');
    }

    // Use optional chaining for req.body, as it may be undefined in GET/DELETE requests
    const targetId = req.params?.id ?? req.body?.id ?? req.query?.id;

    // Check if the target ID is provided and matches the authenticated user's ID
    if (!targetId) {
      throw new AppError(ERROR_CODES.BAD_REQUEST, 'Target user ID is missing');
    }

    // Check if the authenticated user is trying to access their own data
    if (String(targetId) !== String(req.user.id)) {
      throw new AppError(
        ERROR_CODES.FORBIDDEN,
        'You can only access your own data',
      );
    }

    return true;
  }
}
