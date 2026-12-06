import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SetupAdminDto } from './dto/setup-admin.dto';
import { ProfileService } from '../../product/profile/profile.service';
import { SetupIsEnabledResponseDto } from './dto/setup-is-enabled-response.dto';
import { TokenManagerService } from '../token/token-manager.service';
import { EmailManagerService } from '../communication/email/email-manager.service';
import { SetupStatusResponseDto } from './dto/setup-status-response.dto';
import { SetupCreateAdminResponseDto } from './dto/setup-create-admin-response.dto';
import { TokenType } from '../token/token.types';
import { randomUUID } from 'crypto';
import { DeviceId, SessionId } from 'src/types';
import { CookieAction, CookieName } from '../cookie/cookie.types';
import { CookieService } from '../cookie/cookie.service';
import { CookieResponse } from '../cookie/cookie.interceptor';
import { SetupConfirmEmailResponseDto } from './dto/setup-confirm-email-response.dto';

@Injectable()
export class SetupService {
  private readonly logger = new Logger(SetupService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly tokenService: TokenManagerService,
    private readonly profileService: ProfileService,
    private readonly emailService: EmailManagerService,
    private readonly cookieService: CookieService,
  ) {}

  async isSetupEnabled(): Promise<SetupIsEnabledResponseDto> {
    const isAdminExists = await this.profileService.existsAdmin();

    return { isSetupEnabled: !isAdminExists };
  }

  async verifyOwnerEmail(
    email: string,
    deviceId: DeviceId,
  ): Promise<{ data: { message: string }; cookies: CookieAction[] }> {
    const ownerEmail = this.config.get<string>('OWNER_EMAIL');

    // check if OWNER_EMAIL configured
    if (!ownerEmail) {
      throw new UnauthorizedException('Owner email not configured');
    }

    // revoke all previous setup tokens
    const result = await this.tokenService.revokeByType(
      TokenType.INITIAL_SETUP,
    );
    console.log('Result of revoking setup token ' + result);

    const response = {
      data: { message: `Check your email ${email}` },
      cookies: [] as CookieAction[],
    };

    if (email !== ownerEmail) {
      this.logger.warn(`Invalid email attempt: ${email}`);

      return response;
    }

    const sessionId = randomUUID() as SessionId;

    const { encodedToken, token } = await this.tokenService.createSetupToken(
      ownerEmail,
      deviceId,
      sessionId,
    );

    await this.emailService.sendSetupConfirmationEmail(
      ownerEmail,
      encodedToken,
      token.expiresAt,
    );

    response.cookies.push(
      this.cookieService.buildCookie(CookieName.SETUP_SESSION_ID, sessionId),
    );

    return response;
  }

  async confirmOwnerEmail(
    encodedToken: string,
  ): Promise<SetupConfirmEmailResponseDto> {
    const token =
      await this.tokenService.validateSetupTokenFromEmail(encodedToken);

    console.log('TokenId: ' + token.id);

    const updatedToken = await this.tokenService.confirmOwnerEmail(token.id);

    return {
      isEmailConfirmed: updatedToken.payload.isConfirmed,
    };
  }

  async getStatus(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ): Promise<SetupStatusResponseDto> {
    const { isEmailConfirmed } = await this.tokenService.isOwnerEmailConfirmed(
      ownerEmail,
      deviceId,
      sessionId,
    );

    return { isEmailConfirmed };
  }

  async createInitialAdmin(
    { email, password }: SetupAdminDto,
    deviceId: DeviceId,
    sessionId: SessionId,
  ): Promise<CookieResponse<SetupCreateAdminResponseDto>> {
    const {
      id,
      payload: { ownerEmail, isConfirmed },
    } = await this.tokenService.getSetupToken(email, deviceId, sessionId);

    if (!isConfirmed) {
      throw new UnauthorizedException('Owner email is not confirmed');
    }

    const profile = await this.profileService.createAdmin({
      email: ownerEmail,
      password: password,
    });

    await this.tokenService.revokeById(id);

    const cookies = [
      this.cookieService.buildClearCookie(CookieName.SETUP_SESSION_ID),
    ];

    if (profile) {
      return { data: { isAdminCreated: true }, cookies };
    } else {
      return { data: { isAdminCreated: false }, cookies };
    }
  }
}
