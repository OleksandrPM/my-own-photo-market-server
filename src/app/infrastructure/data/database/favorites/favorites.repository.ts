import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DbConnectionName } from '../database.constants';
import { FavoriteOrmEntity } from './favorite.orm-entity';
import { UserId } from 'src/types/identifiers.types';

@Injectable()
export class FavoritesRepository {
  constructor(
    @InjectRepository(FavoriteOrmEntity, DbConnectionName.READER)
    private readonly reader: Repository<FavoriteOrmEntity>,

    @InjectRepository(FavoriteOrmEntity, DbConnectionName.EDITOR)
    private readonly editor: Repository<FavoriteOrmEntity>,
  ) {}

  // ---------- Read ----------

  findByUserId(userId: UserId): Promise<FavoriteOrmEntity[]> {
    return this.reader.find({
      where: { userId },
      order: { addedAt: 'DESC' },
    });
  }

  findByImageId(imageId: number): Promise<FavoriteOrmEntity[]> {
    return this.reader.find({
      where: { imageId },
      order: { addedAt: 'DESC' },
    });
  }

  findOne(userId: UserId, imageId: number): Promise<FavoriteOrmEntity | null> {
    return this.reader.findOneBy({ userId, imageId });
  }

  exists(userId: UserId, imageId: number): Promise<boolean> {
    return this.reader.exists({ where: { userId, imageId } });
  }

  // ---------- Write ----------

  create(userId: UserId, imageId: number): FavoriteOrmEntity {
    return this.editor.create({ userId, imageId });
  }

  save(entity: FavoriteOrmEntity): Promise<FavoriteOrmEntity> {
    return this.editor.save(entity);
  }

  delete(userId: UserId, imageId: number) {
    return this.editor.delete({ userId, imageId });
  }

  deleteAllByUserId(userId: UserId) {
    return this.editor.delete({ userId });
  }
}
