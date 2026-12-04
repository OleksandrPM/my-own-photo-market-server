import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { TokensRepository } from 'src/app/infrastructure/data/database/tokens/tokens.repository';
import { PersistentTokenType } from '../token.types';
import {
  PersistentTokenWhere,
  PersistentTokenPatch,
  PersistentTokenState,
} from './persistent-token.types';
import { PersistentTokenEntity } from './entities/persistent-token.entity';
import { TOKEN_CONFIG } from '../token.config';
import {
  decodeToken,
  encodeToken,
  generateRandomToken,
  hashToken,
  verifyTokenHash,
} from '../token.utils';
import { requirePersistentTokenOfType } from './persistent-token.guards';
import {
  PersistentTokenCreateArgs,
  PersistentTokenPayload,
  PersistentTokenRevocationCriteria,
  TokenValidationMode,
  ValidationOptions,
} from './persistent-token.definitions';

@Injectable()
export class PersistentTokenService {
  constructor(private readonly tokensRepository: TokensRepository) {}

  // Helpers

  private async revokeExistingTokensForCreate<T extends PersistentTokenType>(
    type: T,
    revokeArgs: PersistentTokenRevocationCriteria<T>,
  ): Promise<void> {
    await this.tokensRepository.updateActive(
      {
        type,
        ...revokeArgs,
      },
      {
        revokedAt: new Date(),
      },
    );
  }

  private validateRequirements<T extends PersistentTokenType>(
    token: PersistentTokenEntity<T>,
    { validateMode, validateArgs }: ValidationOptions<T>,
  ): void {
    const config = TOKEN_CONFIG[token.type];

    if (validateMode === TokenValidationMode.FULL) {
      if (config.requiresDeviceId) {
        if (!('deviceId' in validateArgs) || !validateArgs.deviceId) {
          throw new UnauthorizedException('DeviceId is required');
        }

        token.assertDevice(validateArgs.deviceId);
      }

      if (
        config.requiresSessionId &&
        !('skipSessionCheck' in validateArgs && validateArgs.skipSessionCheck)
      ) {
        if (!('sessionId' in validateArgs) || !validateArgs.sessionId) {
          throw new UnauthorizedException('SessionId is required');
        }

        token.assertSession(validateArgs.sessionId);
      }

      if (config.requiresUserAssociation) {
        if (!('userId' in validateArgs) || !validateArgs.userId) {
          throw new UnauthorizedException('UserId is required');
        }
        token.assertUser(validateArgs.userId);
      } else {
        token.assertAnonymous();
      }
    }
  }

  private async getVerifiedPersistentTokenEntity<T extends PersistentTokenType>(
    encodedToken: string,
    type: T,
  ): Promise<PersistentTokenEntity<T>> {
    const { tokenId, rawToken } = decodeToken(encodedToken);

    const record = await this.tokensRepository.findById(tokenId);

    const typedRecord = requirePersistentTokenOfType(type, record);

    const token = new PersistentTokenEntity<T>(typedRecord);

    token.assertActive();

    const valid = await verifyTokenHash(token.tokenHash, rawToken);

    if (!valid) {
      throw new UnauthorizedException('Invalid token');
    }

    return token;
  }

  // Public API
  async create<T extends PersistentTokenType>(
    type: T,
    args: PersistentTokenCreateArgs<T>,
    payload: PersistentTokenPayload<T>,
  ): Promise<{
    encodedToken: string;
    token: PersistentTokenEntity<T>;
  }> {
    await this.revokeExistingTokensForCreate(type, args);

    const rawToken = generateRandomToken();
    const tokenHash = await hashToken(rawToken);

    const now = new Date();

    const ormEntity = this.tokensRepository.create({
      userId: 'userId' in args ? args.userId : null,
      type,
      tokenHash,
      payload,
      deviceId: 'deviceId' in args ? args.deviceId : null,
      sessionId: 'sessionId' in args ? args.sessionId : null,
      expiresAt: new Date(now.getTime() + TOKEN_CONFIG[type].ttl),
    } as PersistentTokenState<T>);

    const saved = await this.tokensRepository.save(ormEntity);

    return {
      encodedToken: encodeToken(saved.id, rawToken),
      token: saved as PersistentTokenEntity<T>,
    };
  }

  async getOne<T extends PersistentTokenType>(
    where: PersistentTokenWhere & { type: T },
  ): Promise<PersistentTokenEntity<T>> {
    const record = await this.tokensRepository.findOne(where);

    if (!record) {
      throw new NotFoundException('Token not found');
    }

    const typedRecord = requirePersistentTokenOfType(where.type, record);

    return typedRecord as PersistentTokenEntity<T>;
  }

  async getLatest<T extends PersistentTokenType>(
    where: PersistentTokenWhere,
  ): Promise<PersistentTokenEntity<T>> {
    const record = await this.tokensRepository.findLatest(where);

    if (!record) {
      throw new NotFoundException('Token not found');
    }

    return record as PersistentTokenEntity<T>;
  }

  async getActive<T extends PersistentTokenType>(
    where: PersistentTokenWhere,
  ): Promise<PersistentTokenEntity<T>> {
    const record = await this.tokensRepository.findOneActive(where);

    if (!record) {
      throw new NotFoundException('Token not found');
    }

    return record as PersistentTokenEntity<T>;
  }

  async getMany(
    where: PersistentTokenWhere,
  ): Promise<PersistentTokenEntity<PersistentTokenType>[]> {
    const records = await this.tokensRepository.findMany(where);

    return records as PersistentTokenEntity<PersistentTokenType>[];
  }

  async validate<T extends PersistentTokenType>(
    encodedToken: string,
    type: T,
    validateOptions: ValidationOptions<T>,
  ): Promise<PersistentTokenEntity<T>> {
    const token = await this.getVerifiedPersistentTokenEntity(
      encodedToken,
      type,
    );

    this.validateRequirements(token, validateOptions);

    return token;
  }

  async update<T extends PersistentTokenType>(
    type: T,
    where: PersistentTokenWhere,
    patch: PersistentTokenPatch<T>,
  ): Promise<PersistentTokenEntity<T>> {
    const { raw } = await this.tokensRepository.update(where, patch);

    const typedRecord = requirePersistentTokenOfType(type, raw);

    return typedRecord as PersistentTokenEntity<T>;
  }

  async rotate<T extends PersistentTokenType>(
    encodedToken: string,
    type: T,
    validateOptions: ValidationOptions<T>,
  ): Promise<{
    encodedToken: string;
    token: PersistentTokenEntity<T>;
  }> {
    const token = await this.validate(encodedToken, type, validateOptions);

    const rawToken = generateRandomToken();
    const newHash = await hashToken(rawToken);

    const expiresAt = new Date(Date.now() + TOKEN_CONFIG[token.type].ttl);

    const tokenRecord = await this.tokensRepository.rotate(
      token.id,
      token.tokenHash,
      newHash,
      expiresAt,
    );

    if (!tokenRecord) {
      throw new UnauthorizedException('Token already rotated');
    }

    return {
      encodedToken: encodeToken(token.id, rawToken),
      token: tokenRecord as PersistentTokenEntity<T>,
    };
  }

  async revokeWhere<T extends PersistentTokenType>(
    where: PersistentTokenWhere,
    date = new Date(),
  ): Promise<PersistentTokenEntity<T>> {
    const { raw } = await this.tokensRepository.updateActive(where, {
      revokedAt: date,
    });

    return raw as PersistentTokenEntity<T>;
  }

  async revokeById<T extends PersistentTokenType>(
    id: number,
    date = new Date(),
  ): Promise<PersistentTokenEntity<T>> {
    await this.getActive({ id });

    const { raw } = await this.tokensRepository.updateActive(
      { id },
      {
        revokedAt: date,
      },
    );

    return raw as PersistentTokenEntity<T>;
  }

  async revokeByType<T extends PersistentTokenType>(
    type: T,
  ): Promise<PersistentTokenEntity<T>> {
    return (await this.revokeWhere({ type })) as PersistentTokenEntity<T>;
  }
}
