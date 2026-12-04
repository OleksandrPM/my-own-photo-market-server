import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DbConnectionName } from '../database.constants';
import { CartOrmEntity } from './cart.orm-entity';
import { SessionId, UserId } from 'src/types/identifiers.types';

@Injectable()
export class CartsRepository {
  constructor(
    @InjectRepository(CartOrmEntity, DbConnectionName.READER)
    private readonly reader: Repository<CartOrmEntity>,

    @InjectRepository(CartOrmEntity, DbConnectionName.EDITOR)
    private readonly editor: Repository<CartOrmEntity>,
  ) {}

  // ---------- Read ----------

  findById(id: number): Promise<CartOrmEntity | null> {
    return this.reader.findOneBy({ id });
  }

  findByUserId(userId: UserId): Promise<CartOrmEntity | null> {
    return this.reader.findOneBy({ userId });
  }

  findBySessionId(sessionId: SessionId): Promise<CartOrmEntity | null> {
    return this.reader.findOneBy({ sessionId });
  }

  // ---------- Write ----------

  createForUser(userId: UserId): CartOrmEntity {
    return this.editor.create({ userId });
  }

  createForSession(sessionId: SessionId): CartOrmEntity {
    return this.editor.create({ sessionId });
  }

  save(entity: CartOrmEntity): Promise<CartOrmEntity> {
    return this.editor.save(entity);
  }

  deleteById(id: number) {
    return this.editor.delete({ id });
  }

  deleteByUserId(userId: UserId) {
    return this.editor.delete({ userId });
  }
}
