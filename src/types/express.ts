import { AuthenticatedUser } from 'src/app/system/auth/auth.types';
import { RequestCookies } from 'src/app/system/cookie/cookie.types';

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
    interface Request {
      cookies: RequestCookies;
    }
  }
}

export {};
