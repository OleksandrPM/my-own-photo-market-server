import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProfileState, UserRole } from 'src/app/product/profile/profile.types';
import { TABLES } from '../database.constants';

@Entity(TABLES.PROFILES)
@Index(`${TABLES.PROFILES}_email_unique_active_idx`, ['email'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
export class ProfileOrmEntity implements ProfileState {
  @PrimaryGeneratedColumn()
  id!: ProfileState['id'];

  @Column({
    type: 'citext',
  })
  email!: ProfileState['email'];

  @Column({ type: 'text', nullable: true, default: null })
  username!: ProfileState['username'];

  @Column({
    name: 'password_hash',
    type: 'text',
    select: false,
  })
  passwordHash!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role!: ProfileState['role'];

  @Column({
    name: 'is_verified',
    type: 'boolean',
    default: false,
  })
  isVerified!: ProfileState['isVerified'];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: ProfileState['createdAt'];

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: ProfileState['updatedAt'];

  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  deletedAt!: ProfileState['deletedAt'];
}
