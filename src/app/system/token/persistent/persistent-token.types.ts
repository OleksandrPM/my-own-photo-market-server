import { DeviceId, SessionId, UserId } from 'src/types';
import { PersistentTokenType, TokenType } from '../token.types';
import { TokenConfigMap } from '../token.config';
import { PersistentTokenPayload } from './persistent-token.definitions';

// Config
export type PersistTokenConfig<T extends PersistentTokenType> =
  TokenConfigMap[T];

export type PersistentTokenConfigMap = Pick<
  TokenConfigMap,
  PersistentTokenType
>;

// State
type RequirementKey =
  | 'requiresUserAssociation'
  | 'requiresDeviceId'
  | 'requiresSessionId';

type RequiredField<
  T extends PersistentTokenType,
  K extends RequirementKey,
  TValue,
> = T extends T
  ? PersistTokenConfig<T>[K] extends true
    ? TValue
    : null
  : never;

export interface PersistentTokenState<T extends PersistentTokenType> {
  id: number;
  type: T;
  tokenHash: string;
  userId: RequiredField<T, 'requiresUserAssociation', UserId>;
  deviceId: RequiredField<T, 'requiresDeviceId', DeviceId>;
  sessionId: RequiredField<T, 'requiresSessionId', SessionId>;
  payload: PersistentTokenPayload<T>;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

// Where types
export type PersistentTokenWhere = Partial<
  Omit<PersistentTokenState<PersistentTokenType>, 'payload'>
> & {
  payload?: Partial<PersistentTokenPayload<PersistentTokenType>>;
};

export type TypedPersistentTokenWhere<T extends PersistentTokenType> = Partial<
  Omit<PersistentTokenState<T>, 'payload'>
> &
  (PersistentTokenPayload<T> extends null
    ? {}
    : {
        payload?: Partial<PersistentTokenPayload<T>>;
      });

// Patching
type ImmutableTokenFields =
  | 'id'
  | 'type'
  | 'userId'
  | 'deviceId'
  | 'sessionId'
  | 'createdAt';

type BasePersistentTokenPatch<T extends PersistentTokenType> = Partial<
  Omit<PersistentTokenState<T>, ImmutableTokenFields | 'tokenHash' | 'payload'>
>;

type PersistentTokenPayloadPatch<T extends PersistentTokenType> =
  PersistentTokenPayload<T> extends null
    ? { payload?: never }
    : { payload?: Partial<PersistentTokenPayload<T>> };

export type PersistentTokenPatch<T extends PersistentTokenType> =
  BasePersistentTokenPatch<T> &
    PersistentTokenPayloadPatch<T> &
    (T extends TokenType.REFRESH ? { tokenHash?: string } : {});

// Encoding-decoding
export type ParsedToken = {
  tokenId: number;
  rawToken: string;
};
