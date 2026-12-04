import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TokenManagerService } from './token-manager.service';
import { TokensDataModule } from 'src/app/infrastructure/data/database/tokens/tokens-data.module';
import { CsrfTokenService } from './csrf/csrf-token.service';
import { JwtTokenService } from './jwt/jwt-token.service';
import { PersistentTokenService } from './persistent/persistent-token.service';
import { RefreshTokenService } from './persistent/handlers/refresh-token.service';
import { SetupTokenService } from './persistent/handlers/setup-token.service';
import { EmailConfirmTokenService } from './persistent/handlers/email-confirm-token.service';
import { EmailChangeTokenService } from './persistent/handlers/email-change-token.service';
import { PasswordResetTokenService } from './persistent/handlers/password-reset-token.service';
import { TwoFactorAuthTokenService } from './persistent/handlers/two-factor-token.service';

@Module({
  imports: [
    JwtModule.register({
      global: true,
    }),
    TokensDataModule,
  ],
  providers: [
    CsrfTokenService,
    JwtTokenService,
    PersistentTokenService,
    RefreshTokenService,
    SetupTokenService,
    EmailConfirmTokenService,
    EmailChangeTokenService,
    PasswordResetTokenService,
    TwoFactorAuthTokenService,
    TokenManagerService,
  ],
  exports: [TokenManagerService],
})
export class TokenModule {}
