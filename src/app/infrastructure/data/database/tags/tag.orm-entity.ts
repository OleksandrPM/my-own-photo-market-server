import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { TABLES } from '../database.constants';
import { TagState } from 'src/app/product/tag/tag.types';

@Entity(TABLES.TAGS)
@Index(`${TABLES.TAGS}_name_unique_idx`, ['name'], { unique: true })
export class TagOrmEntity implements TagState {
  @PrimaryGeneratedColumn()
  id!: TagState['id'];

  @Column({
    type: 'citext',
    nullable: false,
  })
  name!: TagState['name'];
}
