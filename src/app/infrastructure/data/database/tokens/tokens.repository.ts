import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, IsNull, Raw, Repository } from 'typeorm';
import { DbConnectionName } from '../database.constants';
import { TokenOrmEntity } from './token.orm-entity';
import {
  TokenOrmFindManyOptions,
  TokenOrmFindOneOptions,
  TokenOrmPatch,
  TokenOrmWhere,
} from './tokens-data.types';
import { PersistentTokenType } from 'src/app/system/token/token.types';
import {
  PersistentTokenState,
  PersistentTokenWhere,
} from 'src/app/system/token/persistent/persistent-token.types';

@Injectable()
export class TokensRepository {
  constructor(
    @InjectRepository(TokenOrmEntity, DbConnectionName.READER)
    private readonly reader: Repository<TokenOrmEntity>,

    @InjectRepository(TokenOrmEntity, DbConnectionName.EDITOR)
    private readonly editor: Repository<TokenOrmEntity>,
  ) {}

  private toOrmWhere(where: PersistentTokenWhere): TokenOrmWhere {
    return where as TokenOrmWhere;
  }

  private buildActiveOrmWhere(where: PersistentTokenWhere): TokenOrmWhere {
    return {
      ...this.toOrmWhere(where),
      revokedAt: IsNull(),
      expiresAt: Raw((alias) => `${alias} > NOW()`),
    };
  }

  create<T extends PersistentTokenType>(
    data: DeepPartial<PersistentTokenState<T>>,
  ) {
    return this.editor.create(data);
  }

  save<T extends PersistentTokenType>(entity: PersistentTokenState<T>) {
    return this.editor.save(entity);
  }

  findOne(where: PersistentTokenWhere, options?: TokenOrmFindOneOptions) {
    return this.reader.findOne({
      where: this.toOrmWhere(where),
      ...options,
    });
  }

  findLatest(where: PersistentTokenWhere) {
    return this.reader.findOne({
      where: this.toOrmWhere(where),
      order: {
        createdAt: 'DESC',
      },
    });
  }

  findById(id: number) {
    return this.reader.findOneBy({ id });
  }

  findMany(where: PersistentTokenWhere, options?: TokenOrmFindManyOptions) {
    return this.reader.find({
      where: this.toOrmWhere(where),
      ...options,
    });
  }

  findOneActive(where: PersistentTokenWhere) {
    return this.reader.findOne({
      where: this.buildActiveOrmWhere(where),
    });
  }

  findLatestActive(where: PersistentTokenWhere) {
    return this.reader.findOne({
      where: this.buildActiveOrmWhere(where),
      order: {
        createdAt: 'DESC',
      },
    });
  }

  findManyActive(where: PersistentTokenWhere) {
    return this.reader.find({
      where: this.buildActiveOrmWhere(where),
    });
  }

  update(where: PersistentTokenWhere, patch: TokenOrmPatch) {
    return this.editor.update(this.toOrmWhere(where), patch);
  }

  async updateActive(where: PersistentTokenWhere, patch: TokenOrmPatch) {
    return this.editor.update(this.buildActiveOrmWhere(where), patch);
  }

  async mergePayloadById(id: number, payloadPatch: Record<string, unknown>) {
    return this.editor
      .createQueryBuilder()
      .update(TokenOrmEntity)
      .set({
        payload: () => `COALESCE(payload, '{}'::jsonb) || :patch::jsonb`,
      })
      .where('id = :id', { id })
      .setParameter('patch', JSON.stringify(payloadPatch))
      .execute();
  }

  async rotate(
    id: number,
    previousHash: string,
    newHash: string,
    expiresAt: Date,
  ): Promise<TokenOrmEntity | null> {
    const result = await this.editor
      .createQueryBuilder()
      .update(TokenOrmEntity)
      .set({
        tokenHash: newHash,
        expiresAt,
      })
      .where('id = :id', { id })
      .andWhere('token_hash = :previousHash', {
        previousHash,
      })
      .andWhere('revoked_at IS NULL')
      .andWhere('expires_at > NOW()')
      .returning('*')
      .execute();

    return result.raw[0] ?? null;
  }
}
