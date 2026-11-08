import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyPassword } from '../../common/utils/password.utils';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenManagerService } from '../token/token-manager.service';
import { ProfileService } from 'src/app/product/profile/profile.service';
import { ProfileEntity } from 'src/app/product/profile/entities/profile.entity';
import { EmailManagerService } from '../communication/email/email-manager.service';
import { AuthResult, RefreshResult } from './auth.types';
import { WarningCode, warningService } from 'src/app/common/warning';
import { ProfilePresenter } from 'src/app/product/profile/profile.presenter';
import { WarningCollector } from 'src/app/common/warning/warning.collector';
import { VerifyEmailResponseDto } from './dto/verify-email-response.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { ProfileMapper } from 'src/app/product/profile/profile.mapper';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly warnings = warningService;

  constructor(
    private readonly profileService: ProfileService,
    private readonly profilePresenter: ProfilePresenter,
    private readonly tokenService: TokenManagerService,
    private readonly emailService: EmailManagerService,
  ) {}

  private async issueAuthResult(
    profile: ProfileEntity,
    deviceId: string,
    warningCollector: WarningCollector = new WarningCollector(),
  ): Promise<AuthResult> {
    const profileDto = await this.profilePresenter.toDto(profile);

    const accessToken = this.tokenService.generateAccessToken(profile.id);

    const { encodedToken: refreshToken } =
      await this.tokenService.createRefreshToken(profile.id, deviceId);

    return {
      response: {
        profile: profileDto,
        accessToken,
        ...(warningCollector.hasAny()
          ? { warnings: warningCollector.getAll() }
          : {}),
      },
      refreshToken,
    };
  }

  async signUp(
    dto: RegisterDto,
    deviceId: string,
    avatar?: Express.Multer.File,
  ): Promise<AuthResult> {
    const warningCollector = new WarningCollector();
    const profile = await this.profileService.createUserProfile(dto, avatar);

    if (!profile) {
      throw new InternalServerErrorException('Profiile creation failed');
    }

    const { encodedToken: confirmationToken, tokenRecord } =
      await this.tokenService.createEmailConfirmationToken(profile.id);

    // Send confirmation email
    try {
      await this.emailService.sendConfirmationEmail(
        profile,
        confirmationToken,
        tokenRecord.expiresAt,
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
    deviceId: string,
  ): Promise<AuthResult> {
    const profileOrm =
      await this.profileService.getByEmailWithPasswordHash(email);

    if (!profileOrm) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await verifyPassword(
      profileOrm.passwordHash,
      password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const profile = ProfileMapper.toDomain(profileOrm);

    return this.issueAuthResult(profile, deviceId);
  }

  async verifyEmail(token: string): Promise<VerifyEmailResponseDto> {
    const tokenRecord =
      await this.tokenService.validateEmailConfirmationToken(token);

    if (!tokenRecord.userId) {
      throw new UnauthorizedException('Invalid token');
    }

    const profile = await this.profileService.findById(tokenRecord.userId);

    if (!profile) {
      throw new UnauthorizedException('User not found');
    }

    // already verified → idempotent return
    if (profile.isVerified) {
      await this.tokenService.revokeTokenById(tokenRecord.id).catch(() => {});

      const profileDto = await this.profilePresenter.toDto(profile);

      return { profile: profileDto };
    }

    // verify email and update profile
    const updatedProfile = await this.profileService.markEmailVerified(
      profile.id,
    );

    // revoke token after successful verification
    await this.tokenService.revokeTokenById(tokenRecord.id);

    const profileDto = await this.profilePresenter.toDto(updatedProfile);

    return { profile: profileDto };
  }

  async refresh(
    refreshToken: string,
    deviceId: string,
  ): Promise<RefreshResult> {
    const tokenRecord = await this.tokenService.validateRefreshToken(
      refreshToken,
      deviceId,
    );

    const profile = await this.profileService.findById(tokenRecord.userId);

    if (!profile) {
      throw new UnauthorizedException('User not found');
    }

    // Issue new tokens
    const accessToken = this.tokenService.generateAccessToken(profile.id);
    const { encodedToken: newRefreshToken } =
      await this.tokenService.createRefreshToken(profile.id, deviceId);

    // Revoke old refresh token
    await this.tokenService.revokeTokenById(tokenRecord.id);

    return { accessToken, refreshToken: newRefreshToken };
  }

  async getMe(userId: ProfileEntity['id']): Promise<MeResponseDto> {
    const profile = await this.profileService.findById(userId);

    if (!profile) {
      throw new UnauthorizedException('Unauthorized');
    }

    const profileDto = await this.profilePresenter.toDto(profile);

    return { profile: profileDto };
  }

  async logout(refreshToken: string, deviceId: string): Promise<void> {
    try {
      const tokenRecord = await this.tokenService.validateRefreshToken(
        refreshToken,
        deviceId,
      );

      await this.tokenService.revokeTokenById(tokenRecord.id);
    } catch {
      // logout must always succeed
    }
  }
}
