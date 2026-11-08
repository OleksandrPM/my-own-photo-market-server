import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { TABLES } from '../database.constants';

@Entity(TABLES.TAGS)
@Index(`${TABLES.TAGS}_name_unique_idx`, ['name'], { unique: true })
export class TagOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'citext',
    nullable: false,
  })
  name!: string;
}
