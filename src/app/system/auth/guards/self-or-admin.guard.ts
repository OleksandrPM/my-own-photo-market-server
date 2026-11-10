import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { UserRole } from 'src/app/product/profile/profile.types';

@Injectable()
export class SelfOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{
      user: { id: number; role: UserRole; email: string };
      params: { id?: string; email?: string };
    }>();

    const user = req.user;

    // If route uses :id
    if ('id' in req.params) {
      const paramId = parseInt(req.params.id!, 10);

      if (!Number.isInteger(paramId)) {
        return false;
      }

      return user.role === UserRole.ADMIN || user.id === paramId;
    }

    // If route uses :email
    if (req.params.email) {
      return user.role === UserRole.ADMIN || user.email === req.params.email;
    }

    return false;
  }
}
