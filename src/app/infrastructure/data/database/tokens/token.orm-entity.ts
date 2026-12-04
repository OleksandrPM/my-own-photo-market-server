import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TABLES } from '../database.constants';
import {
  TokenType,
  PersistentTokenType,
} from 'src/app/system/token/token.types';
import { PersistentTokenState } from 'src/app/system/token/persistent/persistent-token.types';
import type { PersistentTokenPayload } from 'src/app/system/token/persistent/persistent-token.definitions';

@Entity(TABLES.TOKENS)
@Index(`${TABLES.TOKENS}_user_id_idx`, ['userId'])
@Index(`${TABLES.TOKENS}_type_idx`, ['type'])
@Index(`${TABLES.TOKENS}_expires_at_idx`, ['expiresAt'])
@Index(`${TABLES.TOKENS}_session_id_idx`, ['sessionId'])
@Index(`${TABLES.TOKENS}_token_hash_uq`, ['tokenHash'], { unique: true })
@Index(
  `${TABLES.TOKENS}_active_user_type_created_idx`,
  ['userId', 'type', 'createdAt'],
  {
    where: `"revoked_at" IS NULL`,
  },
)
@Index(
  `${TABLES.TOKENS}_active_session_type_created_idx`,
  ['sessionId', 'type', 'createdAt'],
  {
    where: `"revoked_at" IS NULL`,
  },
)
@Index(`${TABLES.TOKENS}_revoked_at_idx`, ['revokedAt'])
export class TokenOrmEntity<
  T extends PersistentTokenType = PersistentTokenType,
> implements PersistentTokenState<T> {
  @PrimaryGeneratedColumn()
  id!: PersistentTokenState<T>['id'];

  @Column({
    type: 'enum',
    enum: TokenType,
  })
  type!: T;

  @Column({
    name: 'token_hash',
    type: 'text',
  })
  tokenHash!: PersistentTokenState<T>['tokenHash'];

  @Column({
    name: 'user_id',
    type: 'int',
    nullable: true,
  })
  userId!: PersistentTokenState<T>['userId'];

  @Column({
    name: 'device_id',
    type: 'text',
    nullable: true,
  })
  deviceId!: PersistentTokenState<T>['deviceId'];

  @Column({
    name: 'session_id',
    type: 'uuid',
    nullable: true,
  })
  sessionId!: PersistentTokenState<T>['sessionId'];

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  payload!: PersistentTokenPayload<T>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: PersistentTokenState<T>['createdAt'];

  @Column({
    name: 'expires_at',
    type: 'timestamptz',
  })
  expiresAt!: PersistentTokenState<T>['expiresAt'];

  @Column({
    name: 'revoked_at',
    type: 'timestamptz',
    nullable: true,
  })
  revokedAt!: PersistentTokenState<T>['revokedAt'];
}
