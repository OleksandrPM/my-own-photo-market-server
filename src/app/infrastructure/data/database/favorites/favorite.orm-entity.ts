import { CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';
import { TABLES } from '../database.constants';
import type { UserId } from 'src/types/identifiers.types';

@Entity(TABLES.FAVORITES)
@Index(`${TABLES.FAVORITES}_user_id_idx`, ['userId'])
@Index(`${TABLES.FAVORITES}_image_id_idx`, ['imageId'])
export class FavoriteOrmEntity {
  @PrimaryColumn({ name: 'user_id', type: 'int' })
  userId!: UserId;

  @PrimaryColumn({ name: 'image_id', type: 'int' })
  imageId!: number;

  @CreateDateColumn({ name: 'added_at', type: 'timestamptz' })
  addedAt!: Date;
}
