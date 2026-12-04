import { HttpStatus } from '@nestjs/common';

export abstract class DomainError<TCode extends string = string> extends Error {
  abstract readonly status: HttpStatus;
  abstract readonly code: TCode;

  protected constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
