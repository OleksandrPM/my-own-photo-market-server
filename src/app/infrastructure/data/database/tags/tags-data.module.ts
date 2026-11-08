import { Module } from '@nestjs/common';
import { TagsRepository } from './tags.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DbConnectionName } from '../database.constants';
import { TagOrmEntity } from './tag.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TagOrmEntity], DbConnectionName.READER),
    TypeOrmModule.forFeature([TagOrmEntity], DbConnectionName.EDITOR),
  ],
  providers: [TagsRepository],
  exports: [TagsRepository],
})
export class TagsDataModule {}
