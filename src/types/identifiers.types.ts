type Brand<T, TBrand extends string> = T & {
  readonly __brand: TBrand;
};

export type UserId = Brand<number, 'UserId'>;
export type SessionId = Brand<string, 'SessionId'>;
export type DeviceId = Brand<string, 'DeviceId'>;
