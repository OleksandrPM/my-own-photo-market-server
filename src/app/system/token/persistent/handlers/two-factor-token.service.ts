import { Injectable } from '@nestjs/common';
import { DeviceId, UserId } from 'src/types';
import { PersistentTokenService } from '../persistent-token.service';
import { TokenType } from '../../token.types';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class TwoFactorAuthTokenService {
  constructor(private readonly tokenService: PersistentTokenService) {}

  async createTwoFaToken(userId: UserId, deviceId: DeviceId) {
    return this.tokenService.create(
      TokenType.TWO_FA,
      { userId, deviceId },
      null,
    );
  }

  async validateTwoFaToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ) {
    return this.tokenService.validate(encodedToken, TokenType.TWO_FA, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: { userId, deviceId },
    });
  }
}
