type SameSiteOption = 'strict' | 'lax' | 'none';

export enum CookieName {
  CSRF_TOKEN = 'csrfToken',
  REFRESH_TOKEN = 'refreshToken',
  DEVICE_ID = 'deviceId',
  SETUP_SESSION_ID = 'setupSessionId',
}

export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: SameSiteOption;
  path?: string;
  maxAge?: number;
  domain?: string;
}

export type CookiesConfigMap = Record<CookieName, CookieOptions>;

export type RequestCookies = Partial<Record<CookieName, string>>;

interface BaseCookieAction<TName extends CookieName = CookieName> {
  name: TName;
  options: CookieOptions;
}

export interface SetCookieAction<
  TName extends CookieName = CookieName,
> extends BaseCookieAction<TName> {
  type: 'set';
  value: string;
}

export interface ClearCookieAction<
  TName extends CookieName = CookieName,
> extends BaseCookieAction<TName> {
  type: 'clear';
}

export type CookieAction = SetCookieAction | ClearCookieAction;
