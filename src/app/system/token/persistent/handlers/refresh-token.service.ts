import { Injectable } from '@nestjs/common';
import { ProfileEntity } from 'src/app/product/profile/entities/profile.entity';
import { DeviceId, UserId } from 'src/types';
import { PersistentTokenService } from '../persistent-token.service';
import { TokenType } from '../../token.types';
import { PersistentTokenEntity } from '../entities/persistent-token.entity';
import { decodeToken } from '../../token.utils';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class RefreshTokenService {
  constructor(private readonly tokenService: PersistentTokenService) {}

  async createRefreshToken(
    userId: ProfileEntity['id'],
    deviceId: DeviceId,
  ): Promise<{
    encodedToken: string;
    token: PersistentTokenEntity<TokenType.REFRESH>;
  }> {
    return this.tokenService.create(
      TokenType.REFRESH,
      {
        userId,
        deviceId,
      },
      null,
    );
  }

  async validateRefreshToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ): Promise<PersistentTokenEntity<TokenType.REFRESH>> {
    return this.tokenService.validate(encodedToken, TokenType.REFRESH, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: { userId, deviceId },
    });
  }

  async getActiveRefreshToken(
    encodedToken: string,
    deviceId: DeviceId,
  ): Promise<PersistentTokenEntity<TokenType.REFRESH>> {
    const { tokenId } = decodeToken(encodedToken);

    return this.tokenService.getActive({
      id: tokenId,
      type: TokenType.REFRESH,
      deviceId,
    });
  }

  async rotateRefreshToken(
    encodedToken: string,
    userId: UserId,
    deviceId: DeviceId,
  ) {
    return this.tokenService.rotate(encodedToken, TokenType.REFRESH, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: { userId, deviceId },
    });
  }
}
