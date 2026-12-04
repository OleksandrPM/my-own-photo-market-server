import { TokenOrmEntity } from 'src/app/infrastructure/data/database/tokens/token.orm-entity';
import { PersistentTokenType } from '../token.types';
import { UnauthorizedException } from '@nestjs/common';

export function requirePersistentTokenOfType<T extends PersistentTokenType>(
  type: T,
  token: TokenOrmEntity<PersistentTokenType> | null,
): TokenOrmEntity<T> {
  if (!token) {
    throw new UnauthorizedException('Token not found');
  }

  console.log('Type ' + type);
  console.log('token type ' + token.type);

  if (token.type !== type) {
    throw new UnauthorizedException('Invalid token type');
  }

  return token as unknown as TokenOrmEntity<T>;
}
