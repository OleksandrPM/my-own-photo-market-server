import { UserId } from 'src/types';
import { TokenType } from '../token.types';

export type AccessJwtPayload = {
  sub: UserId;
  type: TokenType.ACCESS;
};
