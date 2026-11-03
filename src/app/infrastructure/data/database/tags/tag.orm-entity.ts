import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('tags')
@Index('tags_name_unique_idx', ['name'], { unique: true })
export class TagOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'citext',
    nullable: false,
  })
  name!: string;
}
