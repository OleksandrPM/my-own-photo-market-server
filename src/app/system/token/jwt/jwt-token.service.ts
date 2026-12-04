import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TOKEN_CONFIG } from '../token.config';
import { AccessJwtPayload } from './jwt-token.types';
import { UserId } from 'src/types';
import { TokenType } from '../token.types';
import { msToSeconds } from 'src/app/common/utils';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private getAccessSecret(): string {
    return this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
  }

  private signAccessToken(payload: AccessJwtPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.getAccessSecret(),
      expiresIn: msToSeconds(TOKEN_CONFIG[TokenType.ACCESS].ttl),
    });
  }

  generateAccessToken(userId: UserId): string {
    return this.signAccessToken({
      sub: userId,
      type: TokenType.ACCESS,
    });
  }

  verifyAccessToken(token: string): AccessJwtPayload {
    return this.jwtService.verify<AccessJwtPayload>(token, {
      secret: this.getAccessSecret(),
    });
  }

  decodeAccessToken(token: string): AccessJwtPayload | null {
    const payload = this.jwtService.decode(token);

    if (!payload || typeof payload !== 'object') {
      return null;
    }

    return payload as AccessJwtPayload;
  }
}
