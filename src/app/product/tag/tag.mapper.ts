import { TagOrmEntity } from 'src/app/infrastructure/data/database/tags/tag.orm-entity';
import { TagEntity } from './entities/tag.entity';

export class TagMapper {
  static toDomain(orm: TagOrmEntity): TagEntity {
    return TagEntity.create({
      id: orm.id,
      name: orm.name,
    });
  }

  static toOrm(entity: TagEntity): TagOrmEntity {
    return {
      id: entity.id,
      name: entity.name,
    } as TagOrmEntity;
  }
}
