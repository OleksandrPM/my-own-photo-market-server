import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PersistentTokenService } from '../persistent-token.service';
import { PersistentTokenEntity } from '../entities/persistent-token.entity';
import { TokenType } from '../../token.types';
import { DeviceId, SessionId } from 'src/types';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class SetupTokenService {
  private readonly logger = new Logger(SetupTokenService.name);
  constructor(private readonly tokenService: PersistentTokenService) {}

  // TODO: Think about using findLatestActive
  private findLatestSetupToken(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ): Promise<PersistentTokenEntity<TokenType.INITIAL_SETUP>> {
    return this.tokenService.getLatest({
      type: TokenType.INITIAL_SETUP,
      deviceId,
      sessionId,
      payload: { ownerEmail },
    });
  }

  async findSetupTokenById(tokenId: number) {
    return this.tokenService.getOne({
      id: tokenId,
      type: TokenType.INITIAL_SETUP,
    });
  }

  // Public methods
  async createSetupToken(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.tokenService.create(
      TokenType.INITIAL_SETUP,
      {
        deviceId,
        sessionId,
      },
      { ownerEmail, isConfirmed: false },
    );
  }

  async getSetupToken(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.findLatestSetupToken(ownerEmail, deviceId, sessionId);
  }

  async validateSetupToken(
    encodedToken: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    return this.tokenService.validate(encodedToken, TokenType.INITIAL_SETUP, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: { deviceId, sessionId },
    });
  }

  async validateSetupTokenFromEmail(encodedToken: string) {
    return this.tokenService.validate(encodedToken, TokenType.INITIAL_SETUP, {
      validateMode: TokenValidationMode.PARTIAL,
      validateArgs: {},
    });
  }

  async confirmOwnerEmail(
    tokenId: number,
  ): Promise<PersistentTokenEntity<TokenType.INITIAL_SETUP>> {
    const token = await this.tokenService.getOne({
      type: TokenType.INITIAL_SETUP,
      id: tokenId,
    });

    if (!token.payload.isConfirmed) {
      const updated = await this.tokenService.update(
        TokenType.INITIAL_SETUP,
        { id: tokenId },
        {
          payload: { ownerEmail: token.payload.ownerEmail, isConfirmed: true },
        },
      );

      console.log('Updated token in the confirmOwnerEmail ' + updated);
    }

    return token;
  }

  async isOwnerEmailConfirmed(
    ownerEmail: string,
    deviceId: DeviceId,
    sessionId: SessionId,
  ) {
    const token = await this.findLatestSetupToken(
      ownerEmail,
      deviceId,
      sessionId,
    );

    if (!token?.payload) {
      this.logger.warn(`Setup session not found: ${sessionId}`);

      throw new NotFoundException(`Setup session not found: ${sessionId}`);
    }

    const isRevoked = token.revokedAt !== null;
    const isExpired = token.expiresAt <= new Date();

    const isTokenActive = !isRevoked && !isExpired;

    return {
      isEmailConfirmed: isTokenActive && token.payload.isConfirmed,
    };
  }
}
