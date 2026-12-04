import { DeviceId, SessionId, UserId } from 'src/types';
import { PersistentTokenType, TokenType } from '../token.types';

type PersistentTokenDefinitionSchema<
  TCreateArgs,
  TPayload,
  TValidateArgs,
  TRevocationCriteria,
> = {
  createArgs: TCreateArgs;
  payload: TPayload;
  validateArgs: TValidateArgs;
  revocationCriteria: TRevocationCriteria;
};

type PersistentTokenDefinitionMap = {
  [TokenType.REFRESH]: PersistentTokenDefinitionSchema<
    { userId: UserId; deviceId: DeviceId },
    null,
    { userId: UserId; deviceId: DeviceId },
    { userId: UserId; deviceId: DeviceId }
  >;

  [TokenType.INITIAL_SETUP]: PersistentTokenDefinitionSchema<
    { deviceId: DeviceId; sessionId: SessionId },
    { ownerEmail: string; isConfirmed: boolean },
    { deviceId: DeviceId; sessionId: SessionId },
    {}
  >;

  [TokenType.EMAIL_CONFIRMATION]: PersistentTokenDefinitionSchema<
    { userId: UserId },
    { email: string },
    {},
    { userId: UserId }
  >;

  [TokenType.EMAIL_CHANGE]: PersistentTokenDefinitionSchema<
    { userId: UserId },
    { oldEmail: string; newEmail: string },
    { userId: UserId },
    { userId: UserId }
  >;

  [TokenType.PASSWORD_RESET]: PersistentTokenDefinitionSchema<
    { userId: UserId },
    { email: string },
    { userId: UserId },
    { userId: UserId }
  >;

  [TokenType.TWO_FA]: PersistentTokenDefinitionSchema<
    { userId: UserId; deviceId: DeviceId },
    null,
    { userId: UserId; deviceId: DeviceId },
    { userId: UserId; deviceId: DeviceId }
  >;
};

export type PersistentTokenDefinition<T extends PersistentTokenType> =
  PersistentTokenDefinitionMap[T];

export type PersistentTokenCreateArgs<T extends PersistentTokenType> =
  PersistentTokenDefinition<T>['createArgs'];

export type PersistentTokenValidateArgs<T extends PersistentTokenType> =
  PersistentTokenDefinition<T>['validateArgs'];

export type PersistentTokenPayload<T extends PersistentTokenType> =
  PersistentTokenDefinition<T>['payload'];

export type PersistentTokenRevocationCriteria<T extends PersistentTokenType> =
  PersistentTokenDefinition<T>['revocationCriteria'];

// Partial validation
export enum TokenValidationMode {
  FULL = 'FULL',
  PARTIAL = 'PARTIAL',
}

export type ValidationOptions<T extends PersistentTokenType> =
  | {
      validateMode: TokenValidationMode.FULL;
      validateArgs: PersistentTokenValidateArgs<T>;
    }
  | {
      validateMode: TokenValidationMode.PARTIAL;
      validateArgs: Partial<PersistentTokenValidateArgs<T>>;
    };
