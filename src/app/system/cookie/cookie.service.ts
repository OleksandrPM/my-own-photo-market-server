import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ClearCookieAction,
  CookieName,
  CookieOptions,
  SetCookieAction,
} from './cookie.types';
import { CookieConfigService } from './cookie-config.service';

@Injectable()
export class CookieService {
  private readonly isLocalhost: boolean;
  private readonly isHttps: boolean;

  constructor(
    private readonly config: ConfigService,
    private readonly cookieConfig: CookieConfigService,
  ) {
    const origin = this.config.get<string>('ORIGIN_URL');

    if (!origin) {
      throw new Error('ORIGIN_URL is missing');
    }

    const hostname = new URL(origin).hostname;

    this.isLocalhost = hostname === 'localhost';
    this.isHttps = origin.startsWith('https://');
  }

  private getBaseOptions(): Pick<
    CookieOptions,
    'secure' | 'sameSite' | 'domain'
  > {
    if (this.isLocalhost) {
      return {
        secure: this.isHttps,
        sameSite: this.isHttps ? 'none' : 'lax',
        domain: undefined,
      };
    }

    return {
      secure: true,
      sameSite: 'none',
      domain: undefined,
    };
  }

  getCookieOptions(name: CookieName): CookieOptions {
    return {
      ...this.getBaseOptions(),
      ...this.cookieConfig.getCookieConfig(name),
    };
  }

  buildCookie(name: CookieName, value: string): SetCookieAction {
    return { type: 'set', name, value, options: this.getCookieOptions(name) };
  }

  buildClearCookie(name: CookieName): ClearCookieAction {
    return {
      type: 'clear',
      name,
      options: this.getCookieOptions(name),
    };
  }
}
