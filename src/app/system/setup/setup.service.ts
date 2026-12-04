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

@Injectable()
export class SetupService {
  private readonly logger = new Logger(SetupService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly tokenService: TokenManagerService,
    private readonly profileService: ProfileService,
    private readonly emailService: EmailManagerService,
  ) {}

  async isSetupEnabled(): Promise<SetupIsEnabledResponseDto> {
    const isAdminExists = await this.profileService.existsAdmin();

    return { isSetupEnabled: !isAdminExists };
  }

  async verifyOwnerEmail(
    email: string,
    deviceId: DeviceId,
  ): Promise<{ message: string; sessionId: SessionId }> {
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
      message: `Check your email ${email}`,
      sessionId: randomUUID() as SessionId,
    };

    if (email !== ownerEmail) {
      this.logger.warn(`Invalid email attempt: ${email}`);

      return response;
    }

    const { encodedToken, token } = await this.tokenService.createSetupToken(
      ownerEmail,
      deviceId,
      response.sessionId,
    );

    await this.emailService.sendSetupConfirmationEmail(
      ownerEmail,
      encodedToken,
      token.expiresAt,
    );

    return response;
  }

  async confirmOwnerEmail(
    encodedToken: string,
  ): Promise<{ isConfirmed: boolean }> {
    const token =
      await this.tokenService.validateSetupTokenFromEmail(encodedToken);

    console.log('TokenId: ' + token.id);

    const updatedToken = await this.tokenService.confirmOwnerEmail(token.id);

    return {
      isConfirmed: updatedToken.payload.isConfirmed,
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
  ): Promise<SetupCreateAdminResponseDto> {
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

    if (profile) {
      return { isAdminCreated: true };
    } else {
      return { isAdminCreated: false };
    }
  }
}
