import { Entity, Index, PrimaryColumn } from 'typeorm';
import { TABLES } from '../database.constants';

@Entity(TABLES.IMAGE_TAGS)
@Index(`${TABLES.IMAGE_TAGS}_image_id_idx`, ['imageId'])
@Index(`${TABLES.IMAGE_TAGS}_tag_id_idx`, ['tagId'])
export class ImageTagOrmEntity {
  @PrimaryColumn({ name: 'image_id', type: 'int' })
  imageId!: number;

  @PrimaryColumn({ name: 'tag_id', type: 'int' })
  tagId!: number;
}
