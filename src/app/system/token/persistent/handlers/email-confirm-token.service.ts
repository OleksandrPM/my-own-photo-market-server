import { Injectable } from '@nestjs/common';
import { PersistentTokenService } from '../persistent-token.service';
import { TokenType } from '../../token.types';
import { UserId } from 'src/types';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class EmailConfirmTokenService {
  constructor(private readonly tokenService: PersistentTokenService) {}

  async createEmailConfirmationToken(userId: UserId, email: string) {
    return this.tokenService.create(
      TokenType.EMAIL_CONFIRMATION,
      {
        userId,
      },
      { email },
    );
  }

  async validateEmailConfirmationToken(encodedToken: string) {
    return this.tokenService.validate(
      encodedToken,
      TokenType.EMAIL_CONFIRMATION,
      { validateMode: TokenValidationMode.FULL, validateArgs: {} },
    );
  }
}
