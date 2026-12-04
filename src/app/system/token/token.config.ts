import { toMs } from 'src/app/common/utils';
import { TokenType } from './token.types';

type TokenConfigSchema = {
  ttl: number;
  requiresUserAssociation: boolean;
  requiresDeviceId: boolean;
  requiresSessionId: boolean;
};

type TokenConfigMapContract = Record<TokenType, TokenConfigSchema>;

export const TOKEN_CONFIG = {
  [TokenType.CSRF]: {
    ttl: toMs.hours(1),
    requiresUserAssociation: false,
    requiresDeviceId: false,
    requiresSessionId: false,
  },

  [TokenType.ACCESS]: {
    ttl: toMs.minutes(15),
    requiresUserAssociation: true,
    requiresDeviceId: false,
    requiresSessionId: false,
  },
  [TokenType.REFRESH]: {
    ttl: toMs.days(30),
    requiresUserAssociation: true,
    requiresDeviceId: true,
    requiresSessionId: false,
  },

  [TokenType.INITIAL_SETUP]: {
    ttl: toMs.minutes(15),
    requiresUserAssociation: false,
    requiresDeviceId: true,
    requiresSessionId: true,
  },

  [TokenType.EMAIL_CONFIRMATION]: {
    ttl: toMs.minutes(15),
    requiresUserAssociation: true,
    requiresDeviceId: false,
    requiresSessionId: false,
  },

  [TokenType.EMAIL_CHANGE]: {
    ttl: toMs.minutes(15),
    requiresUserAssociation: true,
    requiresDeviceId: false,
    requiresSessionId: false,
  },

  [TokenType.PASSWORD_RESET]: {
    ttl: toMs.minutes(15),
    requiresUserAssociation: true,
    requiresDeviceId: false,
    requiresSessionId: false,
  },

  [TokenType.TWO_FA]: {
    ttl: toMs.minutes(5),
    requiresUserAssociation: true,
    requiresDeviceId: true,
    requiresSessionId: false,
  },
} as const satisfies TokenConfigMapContract;

export type TokenConfigMap = typeof TOKEN_CONFIG;

export type TokenConfig<T extends TokenType> = TokenConfigMap[T];
