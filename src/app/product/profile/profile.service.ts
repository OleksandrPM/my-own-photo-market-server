import { Injectable, Logger } from '@nestjs/common';
import { hashPassword, verifyPassword } from 'src/app/common/utils';
import { ProfilesRepository } from 'src/app/infrastructure/data/database/profiles/profiles.repository';
import { ProfileOrmEntity } from 'src/app/infrastructure/data/database/profiles/profile.orm-entity';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UserRole } from './profile.types';
import { ProfileEntity } from './entities/profile.entity';
import { AvatarStorageService } from 'src/app/infrastructure/storage/image-storage/avatar-storage.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileMapper } from './profile.mapper';
import { UserId } from 'src/types';
import { ProfileEmailAlreadyExistsError } from './errors/profile-email-exists.error';
import { ProfileNotFoundError } from './errors/profile-not-found.error';
import { ProfileInvalidPasswordError } from './errors/profile-invalid-password.error';

@Injectable()
export class ProfileService {
  constructor(
    private readonly profilesRepository: ProfilesRepository,
    private readonly avatarStorageService: AvatarStorageService,
  ) {}

  private readonly logger = new Logger(ProfileService.name);

  // ---------- helpers ----------

  private async ensureEmailUnique(email: string) {
    const exists = await this.profilesRepository.existsByEmail(email);

    if (exists) {
      this.logger.warn(`Email: ${email} is not unique`);

      throw new ProfileEmailAlreadyExistsError(email);
    }
  }

  private async hashPassword(password?: string): Promise<string | undefined> {
    return password ? hashPassword(password) : undefined;
  }

  private async requireUser(id: UserId): Promise<ProfileOrmEntity> {
    const profileOrm = await this.profilesRepository.findById(id);

    if (!profileOrm) {
      throw new ProfileNotFoundError({ id });
    }

    return profileOrm;
  }

  private async uploadAvatarSafe(
    userId: UserId,
    file?: Express.Multer.File,
  ): Promise<void> {
    if (!file) return;

    try {
      await this.avatarStorageService.uploadAvatar(userId, file);
    } catch (error) {
      this.logger.warn(
        `Avatar upload failed for user ${userId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private async deleteAvatarSafe(userId: UserId): Promise<void> {
    try {
      await this.avatarStorageService.deleteAvatar(userId);
    } catch (error) {
      this.logger.warn(`Failed to delete avatar for user ${userId}`, error);
    }
  }

  //  Read operations

  async findById(id: UserId): Promise<ProfileEntity | null> {
    const profileOrm = await this.profilesRepository.findById(id);

    if (profileOrm) {
      return ProfileMapper.toDomain(profileOrm);
    }

    return null;
  }

  async getById(id: UserId): Promise<ProfileEntity> {
    const profileOrm = await this.requireUser(id);

    return ProfileMapper.toDomain(profileOrm);
  }

  async getByEmail(email: string): Promise<ProfileEntity> {
    const profileOrm = await this.profilesRepository.findByEmail(email);

    if (!profileOrm) {
      throw new ProfileNotFoundError({ email });
    }

    return ProfileMapper.toDomain(profileOrm);
  }

  async getByEmailWithPassword(
    email: string,
    password: string,
  ): Promise<ProfileEntity> {
    const profileOrm =
      await this.profilesRepository.findByEmailWithPasswordHash(email);

    if (!profileOrm) {
      throw new ProfileNotFoundError({ email });
    }

    const isPasswordValid = await verifyPassword(
      profileOrm.passwordHash,
      password,
    );

    if (!isPasswordValid) {
      throw new ProfileInvalidPasswordError({ email });
    }

    return ProfileMapper.toDomain(profileOrm);
  }

  async existsAdmin(): Promise<boolean> {
    return this.profilesRepository.existsAdmin();
  }

  // Write operations

  async create(
    dto: CreateProfileDto,
    options?: {
      role?: UserRole;
      avatar?: Express.Multer.File;
    },
  ): Promise<ProfileEntity> {
    await this.ensureEmailUnique(dto.email);

    const passwordHash = await this.hashPassword(dto.password);

    const profileOrm = this.profilesRepository.create({
      email: dto.email,
      username: dto.username ?? null,
      passwordHash: passwordHash!,
      role: options?.role ?? UserRole.USER,
      isVerified: false,
    });

    const saved = await this.profilesRepository.save(profileOrm);

    await this.uploadAvatarSafe(saved.id, options?.avatar);

    return ProfileMapper.toDomain(saved);
  }

  async createAdmin(
    dto: CreateProfileDto,
    avatar?: Express.Multer.File,
  ): Promise<ProfileEntity> {
    return this.create(dto, { role: UserRole.ADMIN, avatar });
  }

  async update(
    userId: UserId,
    dto: UpdateProfileDto,
    avatar?: Express.Multer.File,
  ): Promise<ProfileEntity> {
    const existingUser = await this.requireUser(userId);

    const payload: Partial<ProfileOrmEntity> = {};

    if (dto.email !== undefined && dto.email !== existingUser.email) {
      await this.ensureEmailUnique(dto.email);
      payload.email = dto.email;
      payload.isVerified = false;
    }

    if (dto.username !== undefined) {
      payload.username = dto.username;
    }

    if (dto.password !== undefined) {
      const passwordHash = await this.hashPassword(dto.password);
      if (passwordHash) {
        payload.passwordHash = passwordHash;
      }
    }

    await this.uploadAvatarSafe(userId, avatar);

    if (Object.keys(payload).length > 0) {
      await this.profilesRepository.update(userId, payload);
    }

    const fresh = await this.requireUser(userId);

    return ProfileMapper.toDomain(fresh);
  }

  async markEmailVerified(userId: UserId): Promise<ProfileEntity> {
    await this.requireUser(userId);
    await this.profilesRepository.update(userId, { isVerified: true });

    const fresh = await this.requireUser(userId);

    return ProfileMapper.toDomain(fresh);
  }

  async markAsDeleted(userId: UserId): Promise<ProfileEntity> {
    await this.requireUser(userId);
    await this.profilesRepository.update(userId, { deletedAt: new Date() });

    const fresh = await this.requireUser(userId);

    return ProfileMapper.toDomain(fresh);
  }

  async remove(userId: UserId): Promise<void> {
    await this.requireUser(userId);
    await this.profilesRepository.delete(userId);
    await this.deleteAvatarSafe(userId);
  }
}
