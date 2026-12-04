import { Injectable } from '@nestjs/common';
import { TokenType } from '../../token.types';
import { PersistentTokenService } from '../persistent-token.service';
import { UserId } from 'src/types';
import { TokenValidationMode } from '../persistent-token.definitions';

@Injectable()
export class EmailChangeTokenService {
  constructor(private readonly tokenService: PersistentTokenService) {}

  async createEmailChangeToken(
    userId: UserId,
    oldEmail: string,
    newEmail: string,
  ) {
    return this.tokenService.create(
      TokenType.EMAIL_CHANGE,
      {
        userId,
      },
      { oldEmail, newEmail },
    );
  }

  async validateEmailChangeToken(encodedToken: string, userId: UserId) {
    return this.tokenService.validate(encodedToken, TokenType.EMAIL_CHANGE, {
      validateMode: TokenValidationMode.FULL,
      validateArgs: {
        userId,
      },
    });
  }
}
