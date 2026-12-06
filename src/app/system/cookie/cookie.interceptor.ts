import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CookieAction } from './cookie.types';

export interface CookieResponse<T> {
  data: T;
  cookies: CookieAction[];
}

@Injectable()
export class CookieInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const res = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((result: unknown) => {
        if (!this.isCookieResponse(result)) {
          return result;
        }

        for (const cookie of result.cookies) {
          if (cookie.type === 'set') {
            res.cookie(cookie.name, cookie.value, cookie.options);
          } else {
            res.clearCookie(cookie.name, cookie.options);
          }
        }

        return result.data;
      }),
    );
  }

  private isCookieResponse(value: unknown): value is CookieResponse<unknown> {
    return (
      typeof value === 'object' &&
      value !== null &&
      'data' in value &&
      'cookies' in value
    );
  }
}
