import { CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';
import { TABLES } from '../database.constants';

@Entity(TABLES.CART_ITEMS)
@Index(`${TABLES.CART_ITEMS}_cart_id_idx`, ['cartId'])
@Index(`${TABLES.CART_ITEMS}_image_id_idx`, ['imageId'])
export class CartItemOrmEntity {
  @PrimaryColumn({ name: 'cart_id', type: 'int' })
  cartId!: number;

  @PrimaryColumn({ name: 'image_id', type: 'int' })
  imageId!: number;

  @CreateDateColumn({ name: 'added_at', type: 'timestamptz' })
  addedAt!: Date;
}
