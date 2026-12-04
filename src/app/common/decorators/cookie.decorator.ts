import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { CookieName } from 'src/app/system/cookie/cookie.types';

export const Cookie = createParamDecorator(
  (cookieName: CookieName, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>();

    return request.cookies[cookieName];
  },
);
