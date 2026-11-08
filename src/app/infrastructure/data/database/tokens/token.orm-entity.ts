import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { TokenType } from 'src/app/system/token/token.types';
import type { PersistentTokenType } from 'src/app/system/token/token.types';
import { TokenPayload } from 'src/app/system/token/token.payload';
import { TABLES } from '../database.constants';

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
export class TokenOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'enum',
    enum: TokenType,
  })
  type!: PersistentTokenType;

  @Column({
    name: 'token_hash',
    type: 'text',
  })
  tokenHash!: string;

  @Column({
    name: 'user_id',
    type: 'int',
    nullable: true,
  })
  userId!: number | null;

  @Column({
    name: 'device_id',
    type: 'text',
    nullable: true,
  })
  deviceId!: string | null;

  @Column({
    name: 'session_id',
    type: 'uuid',
    nullable: true,
  })
  sessionId!: string | null;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  payload!: TokenPayload | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({
    name: 'expires_at',
    type: 'timestamptz',
  })
  expiresAt!: Date;

  @Column({
    name: 'revoked_at',
    type: 'timestamptz',
    nullable: true,
  })
  revokedAt!: Date | null;
}
