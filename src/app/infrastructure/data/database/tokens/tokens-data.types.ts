import {
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  QueryDeepPartialEntity,
} from 'typeorm';
import { TokenOrmEntity } from './token.orm-entity';
import { PersistentTokenType } from 'src/app/system/token/token.types';

export type TokenOrmWhere = FindOptionsWhere<TokenOrmEntity>;

export type TypedTokenOrmWhere<T extends PersistentTokenType> =
  FindOptionsWhere<TokenOrmEntity<T>>;

export type TokenOrmPatch = QueryDeepPartialEntity<TokenOrmEntity>;

export type TokenOrmFindOneOptions = Omit<
  FindOneOptions<TokenOrmEntity>,
  'where'
>;

export type TokenOrmFindManyOptions = Omit<
  FindManyOptions<TokenOrmEntity>,
  'where'
>;
