import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { DbConnectionName } from '../database.constants';
import { TagOrmEntity } from './tag.orm-entity';
import { CreateTagProps, TagState } from 'src/app/product/tag/tag.types';

@Injectable()
export class TagsRepository {
  constructor(
    @InjectRepository(TagOrmEntity, DbConnectionName.READER)
    private readonly reader: Repository<TagOrmEntity>,

    @InjectRepository(TagOrmEntity, DbConnectionName.EDITOR)
    private readonly editor: Repository<TagOrmEntity>,
  ) {}

  // ---------- Read ----------

  findAll(): Promise<TagOrmEntity[]> {
    return this.reader.find();
  }

  findById(id: TagState['id']): Promise<TagOrmEntity | null> {
    return this.reader.findOneBy({ id });
  }

  findByName(name: TagState['name']): Promise<TagOrmEntity | null> {
    return this.reader.findOneBy({ name });
  }

  existsByName(name: TagState['name']): Promise<boolean> {
    return this.reader.exists({ where: { name } });
  }

  async findExistingNames(
    names: readonly string[],
  ): Promise<ReadonlySet<string>> {
    if (names.length === 0) {
      return new Set();
    }

    const tags = await this.reader.find({
      select: {
        name: true,
      },
      where: {
        name: In(names),
      },
    });

    return new Set(tags.map((tag) => tag.name));
  }

  // ---------- Write ----------

  create(props: CreateTagProps): TagOrmEntity {
    return this.editor.create({ name: props.name });
  }

  async createMany(
    names: readonly TagState['name'][],
  ): Promise<TagOrmEntity[]> {
    if (names.length === 0) {
      return [];
    }

    await this.editor
      .createQueryBuilder()
      .insert()
      .into(TagOrmEntity)
      .values(names.map((name) => ({ name })))
      .orIgnore()
      .execute();

    return this.editor.find({
      where: {
        name: In(names),
      },
    });
  }

  save(tag: TagOrmEntity): Promise<TagOrmEntity> {
    return this.editor.save(tag);
  }

  updateById(id: TagState['id'], newName: TagState['name']) {
    return this.editor.update({ id }, { name: newName });
  }

  updateByName(oldName: string, newName: TagState['name']) {
    return this.editor.update({ name: oldName }, { name: newName });
  }

  deleteById(id: TagState['id']) {
    return this.editor.delete({ id });
  }

  deleteByName(name: TagState['name']) {
    return this.editor.delete({ name });
  }
}
