import { Injectable } from '@nestjs/common';
import { CsrfTokenService } from './csrf/csrf-token.service';
import { JwtTokenService } from './jwt/jwt-token.service';
import { PersistentTokenService } from './persistent/persistent-token.service';
import { RefreshTokenService } from './persistent/handlers/refresh-token.service';
import { SetupTokenService } from './persistent/handlers/setup-token.service';
import { EmailConfirmTokenService } from './persistent/handlers/email-confirm-token.service';
import { EmailChangeTokenService } from './persistent/handlers/email-change-token.service';
import { PasswordResetTokenService } from './persistent/handlers/password-reset-token.service';
import { TwoFactorAuthTokenService } from './persistent/handlers/two-factor-token.service';
import { PersistentTokenType } from './token.types';
import { DeviceId, SessionId, UserId } from 'src/types';
import { PersistentTokenWhere } from './persistent/persistent-token.types';

@Injectable()
export class TokenManagerService {
  constructor(
    private readonly csrfTokenService: CsrfTokenService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly tokenService: PersistentTokenService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly setupTokenService: SetupTokenService,
    private readonly emailConfirmTokenService: EmailConfirmTokenService,
    private readonly emailChangeTokenService: EmailChangeTokenService,
    private readonly passwordResetTokenService: PasswordResetTokenService,
    private readonly twoFactorAuthTokenService: TwoFactorAuthTokenService,
  ) {}

  /* CSRF TOKEN METHODS */
  generateCsrfToken(deviceId: DeviceId): string {
    return this.csrfTokenService.generateCsrfToken(deviceId);
  }

  validateCsrfToken(token: string, deviceId: DeviceId): boolean {
    return this.csrfTokenService.validateCsrfToken(token, deviceId);
  }

  /* ACCESS TOKEN METHODS */
  generateAccessToken(userId: UserId): string {
    return this.jwtTokenService.generateAccessToken(userId);
  }

  /* PERSISTENT TOKEN METHODS */
  // Common token management methods
  async getOne<T extends PersistentTokenType>(
    where: PersistentTokenWhere & { type: T },
  ) {
    return this.tokenService.getOne(where);
  }

  async revokeById(id: number) {
    return this.tokenService.revokeById(id);
  }

  async revokeByType<T extends PersistentTokenType>(tokenType: T) {
    return this.tokenService.revokeByType(tokenType);
  }

  // Setup token methods
  async createSetupToken(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.setupTokenService.createSetupToken(
      ownerEmail,
      deviceId,
      sessionId,
    );
  }

  async getSetupToken(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.setupTokenService.getSetupToken(
      ownerEmail,
      deviceId,
      sessionId,
    );
  }

  async validateSetupToken(
    encodedToken: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.setupTokenService.validateSetupToken(
      encodedToken,
      deviceId,
      sessionId,
    );
  }

  async validateSetupTokenFromEmail(encodedToken: string) {
    return this.setupTokenService.validateSetupTokenFromEmail(encodedToken);
  }

  async confirmOwnerEmail(tokenId: number) {
    return this.setupTokenService.confirmOwnerEmail(tokenId);
  }

  async isOwnerEmailConfirmed(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.setupTokenService.isOwnerEmailConfirmed(
      ownerEmail,
      deviceId,
      sessionId,
    );
  }

  // Refresh token methods
  async createRefreshToken(userId: UserId, deviceId: DeviceId) {
    return this.refreshTokenService.createRefreshToken(userId, deviceId);
  }

  async validateRefreshToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ) {
    return this.refreshTokenService.validateRefreshToken(
      encodedToken,
      userId,
      deviceId,
    );
  }

  async getActiveRefreshToken(encodedToken: string, deviceId: DeviceId) {
    return this.refreshTokenService.getActiveRefreshToken(
      encodedToken,
      deviceId,
    );
  }

  async rotateRefreshToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ) {
    return this.refreshTokenService.rotateRefreshToken(
      encodedToken,
      userId,
      deviceId,
    );
  }

  // Email confirmation token methods
  async createEmailConfirmationToken(userId: UserId, email: string) {
    return this.emailConfirmTokenService.createEmailConfirmationToken(
      userId,
      email,
    );
  }

  async validateEmailConfirmationToken(encodedToken: string) {
    return this.emailConfirmTokenService.validateEmailConfirmationToken(
      encodedToken,
    );
  }

  // Email change token methods
  async createEmailChangeToken(
    userId: UserId,
    oldEmail: string,
    newEmail: string,
  ) {
    return this.emailChangeTokenService.createEmailChangeToken(
      userId,
      oldEmail,
      newEmail,
    );
  }

  async validateEmailChangeToken(encodedToken: string, userId: UserId) {
    return this.emailChangeTokenService.validateEmailChangeToken(
      encodedToken,
      userId,
    );
  }

  // Password reset token methods
  async createPasswordResetToken(userId: UserId, email: string) {
    return this.passwordResetTokenService.createPasswordResetToken(
      userId,
      email,
    );
  }

  async validatePasswordResetToken(encodedToken: string, userId: UserId) {
    return this.passwordResetTokenService.validatePasswordResetToken(
      encodedToken,
      userId,
    );
  }

  // Two-factor auth token methods
  async createTwoFaToken(userId: UserId, deviceId: DeviceId) {
    return this.twoFactorAuthTokenService.createTwoFaToken(userId, deviceId);
  }

  async validateTwoFaToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ) {
    return this.twoFactorAuthTokenService.validateTwoFaToken(
      encodedToken,
      userId,
      deviceId,
    );
  }
}
