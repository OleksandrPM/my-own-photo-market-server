import { ProfileOrmEntity } from 'src/app/infrastructure/data/database/profiles/profile.orm-entity';
import { ProfileEntity } from './entities/profile.entity';

export class ProfileMapper {
  static toDomain(orm: ProfileOrmEntity): ProfileEntity {
    return ProfileEntity.create({
      id: orm.id,
      email: orm.email,
      username: orm.username,
      role: orm.role,
      isVerified: orm.isVerified,
      deletedAt: orm.deletedAt,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(entity: ProfileEntity): Partial<ProfileOrmEntity> {
    const props = entity.toJSON();

    return {
      id: props.id,
      email: props.email,
      username: props.username,
      role: props.role,
      isVerified: props.isVerified,
      deletedAt: props.deletedAt,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    };
  }
}
