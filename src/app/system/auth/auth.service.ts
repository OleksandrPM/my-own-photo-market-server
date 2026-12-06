import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenManagerService } from '../token/token-manager.service';
import { ProfileService } from 'src/app/product/profile/profile.service';
import { ProfileEntity } from 'src/app/product/profile/entities/profile.entity';
import { EmailManagerService } from '../communication/email/email-manager.service';
import { AuthResult, LogoutResult, RefreshResult } from './auth.types';
import { WarningCode, warningService } from 'src/app/common/warning';
import { ProfilePresenter } from 'src/app/product/profile/profile.presenter';
import { WarningCollector } from 'src/app/common/warning/warning.collector';
import { VerifyEmailResponseDto } from './dto/verify-email-response.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { DeviceId, UserId } from 'src/types';
import { CookieService } from '../cookie/cookie.service';
import { CookieName } from '../cookie/cookie.types';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly warnings = warningService;

  constructor(
    private readonly profileService: ProfileService,
    private readonly profilePresenter: ProfilePresenter,
    private readonly tokenService: TokenManagerService,
    private readonly cookieService: CookieService,
    private readonly emailService: EmailManagerService,
  ) {}

  private async issueAuthResult(
    profile: ProfileEntity,
    deviceId: DeviceId,
    warningCollector: WarningCollector = new WarningCollector(),
  ): Promise<AuthResult> {
    const profileDto = await this.profilePresenter.toDto(profile);

    const accessToken = this.tokenService.generateAccessToken(profile.id);

    const { encodedToken: refreshToken } =
      await this.tokenService.createRefreshToken(profile.id, deviceId);

    const cookies = [
      this.cookieService.buildCookie(CookieName.REFRESH_TOKEN, refreshToken),
    ];

    return {
      data: {
        profile: profileDto,
        accessToken,
        ...(warningCollector.hasAny()
          ? { warnings: warningCollector.getAll() }
          : {}),
      },
      cookies,
    };
  }

  async signUp(
    dto: RegisterDto,
    deviceId: DeviceId,
    avatar?: Express.Multer.File,
  ): Promise<AuthResult> {
    const warningCollector = new WarningCollector();
    const profile = await this.profileService.create(dto, { avatar });

    if (!profile) {
      throw new InternalServerErrorException('Profiile creation failed');
    }

    const { encodedToken: confirmationToken, token } =
      await this.tokenService.createEmailConfirmationToken(
        profile.id,
        profile.email,
      );

    // Send confirmation email
    try {
      await this.emailService.sendConfirmationEmail(
        profile,
        confirmationToken,
        token.expiresAt,
      );
    } catch (e) {
      this.logger.warn(
        `Confirmation email not sent for userId=${profile.id}, email=${profile.email}`,
        JSON.stringify({ userId: profile.id, email: profile.email }),
        e instanceof Error ? e.stack : undefined,
      );

      warningCollector.add(this.warnings.create(WarningCode.EMAIL_NOT_SENT));
    }

    return this.issueAuthResult(profile, deviceId, warningCollector);
  }

  async signIn(
    { email, password }: LoginDto,
    deviceId: DeviceId,
  ): Promise<AuthResult> {
    const profile = await this.profileService.getByEmailWithPassword(
      email,
      password,
    );

    return this.issueAuthResult(profile, deviceId);
  }

  async verifyEmail(encodedToken: string): Promise<VerifyEmailResponseDto> {
    const tokenRecord =
      await this.tokenService.validateEmailConfirmationToken(encodedToken);

    if (!tokenRecord.userId) {
      throw new UnauthorizedException('Invalid token');
    }

    const profile = await this.profileService.findById(tokenRecord.userId);

    if (!profile) {
      throw new UnauthorizedException('User not found');
    }

    // already verified → idempotent return
    if (profile.isVerified) {
      await this.tokenService.revokeById(tokenRecord.id).catch(() => {});

      const profileDto = await this.profilePresenter.toDto(profile);

      return { profile: profileDto };
    }

    // verify email and update profile
    const updatedProfile = await this.profileService.markEmailVerified(
      profile.id,
    );

    // revoke token after successful verification
    await this.tokenService.revokeById(tokenRecord.id);

    const profileDto = await this.profilePresenter.toDto(updatedProfile);

    return { profile: profileDto };
  }

  async refresh(
    encodedRefreshToken: string,
    deviceId: DeviceId,
  ): Promise<RefreshResult> {
    const token = await this.tokenService.getActiveRefreshToken(
      encodedRefreshToken,
      deviceId,
    );

    const profile = await this.profileService.findById(token.userId);

    if (!profile) {
      throw new UnauthorizedException('User not found');
    }

    // Issue new tokens
    const accessToken = this.tokenService.generateAccessToken(profile.id);

    const { encodedToken: newRefreshToken } =
      await this.tokenService.rotateRefreshToken(
        encodedRefreshToken,
        profile.id,
        deviceId,
      );

    const cookies = [
      this.cookieService.buildCookie(CookieName.REFRESH_TOKEN, newRefreshToken),
    ];

    return { data: { accessToken }, cookies };
  }

  async getMe(userId: UserId): Promise<MeResponseDto> {
    const profile = await this.profileService.findById(userId);

    if (!profile) {
      throw new UnauthorizedException('Unauthorized');
    }

    const profileDto = await this.profilePresenter.toDto(profile);

    return { profile: profileDto };
  }

  async logout(
    encodedRefreshToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ): Promise<LogoutResult> {
    try {
      const tokenRecord = await this.tokenService.validateRefreshToken(
        encodedRefreshToken,
        userId,
        deviceId,
      );

      await this.tokenService.revokeById(tokenRecord.id);
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) {
        throw error;
      }
    }

    return {
      data: { isLoggedOut: true },
      cookies: [
        this.cookieService.buildClearCookie(CookieName.REFRESH_TOKEN),
        this.cookieService.buildClearCookie(CookieName.CSRF_TOKEN),
      ],
    };
  }
}
