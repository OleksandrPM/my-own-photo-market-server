import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from 'src/app/common/error/app.error';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';
import { UserRole } from 'src/app/product/profile/profile.types';

@Injectable()
export class SelfOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{
      user?: { id: number; role: UserRole; email: string };
      params: { id?: string; email?: string };
    }>();

    const user = req.user;

    if (!user) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'Authentication required');
    }

    // If user is admin — immediately allow, but still validate :id below (or rely on ParseIntPipe in the controller)
    if (req.params.id !== undefined) {
      const paramId = Number(req.params.id);

      if (!Number.isInteger(paramId) || paramId <= 0) {
        throw new AppError(
          ERROR_CODES.BAD_REQUEST,
          'Invalid user ID parameter',
        );
      }

      if (user.role === UserRole.ADMIN || user.id === paramId) {
        return true;
      }

      throw new AppError(
        ERROR_CODES.FORBIDDEN,
        'You can only access your own data',
      );
    }

    if (req.params.email !== undefined) {
      if (user.role === UserRole.ADMIN || user.email === req.params.email) {
        return true;
      }

      throw new AppError(
        ERROR_CODES.FORBIDDEN,
        'You can only access your own data',
      );
    }

    throw new AppError(
      ERROR_CODES.BAD_REQUEST,
      'Target user identifier is missing',
    );
  }
}
