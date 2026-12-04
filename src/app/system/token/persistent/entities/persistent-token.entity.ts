import { UnauthorizedException } from '@nestjs/common';
import { DeviceId, SessionId, UserId } from 'src/types';
import { PersistentTokenType } from '../../token.types';
import { PersistentTokenState } from '../persistent-token.types';

export class PersistentTokenEntity<T extends PersistentTokenType> {
  constructor(private readonly state: Readonly<PersistentTokenState<T>>) {}

  get id() {
    return this.state.id;
  }

  get type() {
    return this.state.type;
  }

  get tokenHash() {
    return this.state.tokenHash;
  }

  get userId() {
    return this.state.userId;
  }

  get deviceId() {
    return this.state.deviceId;
  }

  get sessionId() {
    return this.state.sessionId;
  }

  get payload() {
    return this.state.payload;
  }

  get createdAt() {
    return this.state.createdAt;
  }

  get expiresAt() {
    return this.state.expiresAt;
  }
  get revokedAt() {
    return this.state.revokedAt;
  }

  assertActive(now = new Date()): void {
    if (this.state.revokedAt) {
      throw new UnauthorizedException('Token revoked');
    }

    if (this.state.expiresAt < now) {
      throw new UnauthorizedException('Token expired');
    }
  }

  assertDevice(deviceId: DeviceId): void {
    if (this.state.deviceId !== deviceId) {
      throw new UnauthorizedException('Device mismatch');
    }
  }

  assertSession(sessionId: SessionId): void {
    if (this.state.sessionId !== sessionId) {
      throw new UnauthorizedException('Session mismatch');
    }
  }

  assertUser(userId: UserId): void {
    if (this.state.userId === null) {
      throw new UnauthorizedException('Token is not associated with a user');
    }

    if (this.state.userId !== userId) {
      throw new UnauthorizedException('User mismatch');
    }
  }

  assertAnonymous(): void {
    if (this.state.userId !== null) {
      throw new UnauthorizedException(
        'Token must not be associated with a user',
      );
    }
  }
}
