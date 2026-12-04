import { TagOrmEntity } from 'src/app/infrastructure/data/database/tags/tag.orm-entity';
import { TagEntity } from './entities/tag.entity';

export class TagMapper {
  static toDomain(orm: TagOrmEntity): TagEntity {
    return TagEntity.fromState({
      id: orm.id,
      name: orm.name,
    });
  }

  static toOrm(entity: TagEntity): TagOrmEntity {
    const orm = new TagOrmEntity();

    orm.id = entity.id;
    orm.name = entity.name;

    return orm;
  }
}
