import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ProfileService } from 'src/app/product/profile/profile.service';
import { TokenType } from '../../token/token.types';
import { AuthenticatedUser } from '../auth.types';
import { AccessJwtPayload } from '../../token/jwt/jwt-token.types';
import { ERROR_CODES } from 'src/app/common/error/error.catalog';
import { AppError } from 'src/app/common/error/app.error';

@Injectable()
export class AccessJwtStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    configService: ConfigService,
    private readonly profileService: ProfileService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: AccessJwtPayload): Promise<AuthenticatedUser> {
    if (payload.type !== TokenType.ACCESS) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'Invalid token type');
    }

    const user = await this.profileService.findById(payload.sub);

    if (!user || user.deletedAt) {
      throw new AppError(
        ERROR_CODES.UNAUTHORIZED,
        'User not found or deactivated',
      );
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    };
  }
}
