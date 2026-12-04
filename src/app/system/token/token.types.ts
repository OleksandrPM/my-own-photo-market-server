export enum TokenType {
  CSRF = 'csrf',
  ACCESS = 'access',
  REFRESH = 'refresh',
  INITIAL_SETUP = 'initial_setup',
  EMAIL_CONFIRMATION = 'email_confirmation',
  EMAIL_CHANGE = 'email_change',
  PASSWORD_RESET = 'password_reset',
  TWO_FA = 'two_fa',
}

export type CsrfTokenType = TokenType.CSRF;
export type JwtTokenType = TokenType.ACCESS;
export type PersistentTokenType = Exclude<
  TokenType,
  CsrfTokenType | JwtTokenType
>;

// Encoding-decoding
export type ParsedToken = {
  tokenId: number;
  rawToken: string;
};
