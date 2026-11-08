import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { hashPassword } from 'src/app/common/utils';
import { ProfilesRepository } from 'src/app/infrastructure/data/database/profiles/profiles.repository';
import { ProfileOrmEntity } from 'src/app/infrastructure/data/database/profiles/profile.orm-entity';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UserRole } from './profile.types';
import { ProfileEntity } from './entities/profile.entity';
import { AvatarStorageService } from 'src/app/infrastructure/storage/image-storage/avatar-storage.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ERROR_CODES } from 'src/types/error.types';
import { ProfileMapper } from './profile.mapper';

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

      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Operation not allowed',
      });
    }
  }

  private async hashPassword(password?: string): Promise<string | undefined> {
    return password ? hashPassword(password) : undefined;
  }

  private async requireUser(id: number): Promise<ProfileOrmEntity> {
    const profileOrm = await this.profilesRepository.findById(id);

    if (!profileOrm) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: `User with id: ${id} not found`,
      });
    }

    return profileOrm;
  }

  private async uploadAvatarSafe(
    userId: number,
    file?: Express.Multer.File,
  ): Promise<string | null> {
    if (!file) return null;

    try {
      return this.avatarStorageService.uploadAvatar(userId, file);
    } catch (e) {
      console.warn(`Avatar upload failed for user ${userId}`, e);
      return null;
    }
  }

  //  Read operations

  async findById(id: number): Promise<ProfileEntity | null> {
    const profileOrm = await this.profilesRepository.findById(id);

    if (profileOrm) {
      return ProfileMapper.toDomain(profileOrm);
    }
    return null;
  }

  async getById(id: number): Promise<ProfileEntity> {
    const profileOrm = await this.requireUser(id);

    return ProfileMapper.toDomain(profileOrm);
  }

  async getByEmail(email: string): Promise<ProfileEntity> {
    const profileOrm = await this.profilesRepository.findByEmail(email);

    if (!profileOrm) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: `User with email ${email} not found`,
      });
    }

    return ProfileMapper.toDomain(profileOrm);
  }

  async getByEmailWithPasswordHash(email: string): Promise<ProfileOrmEntity> {
    const profileOrm =
      await this.profilesRepository.findByEmailWithPasswordHash(email);

    if (!profileOrm) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: `User with email ${email} not found`,
      });
    }

    return profileOrm;
  }

  async existsAdmin(): Promise<boolean> {
    return this.profilesRepository.existsAdmin();
  }

  // Write operations

  async createUserProfile(
    dto: CreateProfileDto,
    avatar?: Express.Multer.File,
  ): Promise<ProfileEntity> {
    await this.ensureEmailUnique(dto.email);

    const passwordHash = await this.hashPassword(dto.password);

    const profileOrm = this.profilesRepository.create({
      email: dto.email,
      username: dto.username ?? null,
      passwordHash: passwordHash!,
      role: UserRole.USER,
      isVerified: false,
    });

    const saved = await this.profilesRepository.save(profileOrm);

    // Upload avatar if provided
    await this.uploadAvatarSafe(saved.id, avatar);

    const fresh = await this.requireUser(saved.id);

    return ProfileMapper.toDomain(fresh);
  }

  async createAdmin(dto: CreateProfileDto): Promise<ProfileEntity> {
    await this.ensureEmailUnique(dto.email);

    const passwordHash = await this.hashPassword(dto.password);

    const adminOrm = this.profilesRepository.create({
      email: dto.email,
      username: dto.username ?? null,
      passwordHash: passwordHash!,
      role: UserRole.ADMIN,
      isVerified: true,
    });

    const saved = await this.profilesRepository.save(adminOrm);

    return ProfileMapper.toDomain(saved);
  }

  async updateProfile(
    userId: number,
    dto: UpdateProfileDto,
    avatar?: Express.Multer.File,
  ): Promise<ProfileEntity> {
    await this.requireUser(userId);

    const payload: Partial<ProfileOrmEntity> = {
      username: dto.username,
    };

    const passwordHash = await this.hashPassword(dto.password);

    if (passwordHash) {
      payload.passwordHash = passwordHash;
    }

    // Upload avatar if provided
    await this.uploadAvatarSafe(userId, avatar);

    await this.profilesRepository.update(userId, payload);

    const fresh = await this.requireUser(userId);

    return ProfileMapper.toDomain(fresh);
  }

  async markEmailVerified(userId: number): Promise<ProfileEntity> {
    await this.requireUser(userId);
    await this.profilesRepository.update(userId, { isVerified: true });

    const fresh = await this.requireUser(userId);

    return ProfileMapper.toDomain(fresh);
  }

  async deleteProfile(userId: number): Promise<void> {
    await this.requireUser(userId);
    await this.profilesRepository.update(userId, { deletedAt: new Date() });
  }

  async removeProfile(userId: number): Promise<void> {
    await this.requireUser(userId);
    await this.profilesRepository.delete(userId);
  }
}
