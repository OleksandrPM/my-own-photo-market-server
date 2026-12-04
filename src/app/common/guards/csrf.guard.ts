import { Request } from 'express';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TokenManagerService } from 'src/app/system/token/token-manager.service';
import { CookieName } from 'src/app/system/cookie/cookie.types';
import { SKIP_CSRF_KEY } from '../decorators/skip-csrf.decorator';
import { DeviceId } from 'src/types';
import { COMMON_ERROR_CODES } from '../error/common-error-codes';

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenManagerService,
  ) {}

  private static readonly SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

  private isSafeMethod(method: string): boolean {
    return CsrfGuard.SAFE_METHODS.includes(method);
  }

  private validateCsrf(
    deviceId: DeviceId,
    csrfCookie: string,
    csrfHeader: string,
  ): void {
    if (csrfCookie !== csrfHeader) {
      throw new ForbiddenException({
        code: COMMON_ERROR_CODES.FORBIDDEN,
        message: 'CSRF token mismatch',
      });
    }

    if (!this.tokenService.validateCsrfToken(csrfHeader, deviceId)) {
      throw new ForbiddenException({
        code: COMMON_ERROR_CODES.FORBIDDEN,
        message: 'Invalid CSRF token',
      });
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_CSRF_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skip || this.isSafeMethod(req.method)) {
      return true;
    }

    const deviceId = req.cookies[CookieName.DEVICE_ID];
    const csrfCookie = req.cookies[CookieName.CSRF_TOKEN];
    const csrfHeader = req.get('x-csrf-token');

    if (!deviceId || !csrfCookie || !csrfHeader) {
      throw new ForbiddenException({
        code: COMMON_ERROR_CODES.FORBIDDEN,
        message: 'CSRF token missing',
      });
    }

    this.validateCsrf(deviceId, csrfCookie, csrfHeader);

    return true;
  }
}
