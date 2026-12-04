import { Injectable } from '@nestjs/common';
import { PersistentTokenService } from '../persistent-token.service';
import { UserId } from 'src/types';
import { TokenType } from '../../token.types';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class PasswordResetTokenService {
  constructor(private readonly tokenService: PersistentTokenService) {}

  async createPasswordResetToken(userId: UserId, email: string) {
    return this.tokenService.create(
      TokenType.PASSWORD_RESET,
      {
        userId,
      },
      { email },
    );
  }

  async validatePasswordResetToken(encodedToken: string, userId: UserId) {
    return this.tokenService.validate(encodedToken, TokenType.PASSWORD_RESET, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: { userId },
    });
  }
}
