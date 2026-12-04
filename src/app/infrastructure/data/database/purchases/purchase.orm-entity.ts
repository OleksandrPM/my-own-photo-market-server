import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TABLES } from '../database.constants';
import type { UserId } from 'src/types';

@Entity(TABLES.PURCHASES)
@Index(`${TABLES.PURCHASES}_user_id_idx`, ['userId'])
@Index(`${TABLES.PURCHASES}_image_id_idx`, ['imageId'])
@Index(`${TABLES.PURCHASES}_purchased_at_idx`, ['purchasedAt'])
@Index(`${TABLES.PURCHASES}_payment_id_idx`, ['paymentId'])
@Index(`${TABLES.PURCHASES}_user_image_unique_idx`, ['userId', 'imageId'], {
  unique: true,
})
export class PurchaseOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int' })
  userId!: UserId;

  @Column({ name: 'image_id', type: 'int' })
  imageId!: number;

  /**
   * Postgres best practice: store money as NUMERIC, not float.
   * Using string in TS to avoid precision loss.
   */
  @Column({ type: 'numeric', precision: 12, scale: 2 })
  price!: string;

  @Column({ type: 'char', length: 3, nullable: true, default: null })
  currency!: string | null;

  @Column({ name: 'payment_id', type: 'text', nullable: true, default: null })
  paymentId!: string | null;

  @CreateDateColumn({ name: 'purchased_at', type: 'timestamptz' })
  purchasedAt!: Date;
}
