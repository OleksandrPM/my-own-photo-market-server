import { UserRole } from 'src/app/product/profile/profile.types';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ProfileEntity } from 'src/app/product/profile/entities/profile.entity';
import { CookieAction } from '../cookie/cookie.types';

export type AuthResult = {
  data: AuthResponseDto;
  cookies: CookieAction[];
};

export type RefreshResult = {
  data: { accessToken: string };
  cookies: CookieAction[];
};

export type LogoutResult = {
  data: { isLoggedOut: boolean };
  cookies: CookieAction[];
};

export interface AuthenticatedUser {
  id: ProfileEntity['id'];
  email: ProfileEntity['email'];
  role: UserRole;
  isVerified: ProfileEntity['isVerified'];
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}
