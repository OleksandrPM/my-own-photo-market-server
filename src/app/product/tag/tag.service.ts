import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TagEntity } from './entities/tag.entity';
import { TagsRepository } from 'src/app/infrastructure/data/database/tags/tags.repository';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagMapper } from './tag.mapper';

@Injectable()
export class TagService {
  constructor(private readonly tagsRepository: TagsRepository) {}

  async getAll(): Promise<TagEntity[]> {
    const tagsOrm = await this.tagsRepository.findAll();

    return tagsOrm.map(TagMapper.toDomain);
  }

  async getById(id: number): Promise<TagEntity> {
    const tagOrm = await this.tagsRepository.findById(id);

    if (!tagOrm) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    return TagMapper.toDomain(tagOrm);
  }

  async getByName(name: string): Promise<TagEntity> {
    const tagOrm = await this.tagsRepository.findByName(name);

    if (!tagOrm) {
      throw new NotFoundException(`Tag with name ${name} not found`);
    }

    return TagMapper.toDomain(tagOrm);
  }

  async create(name: string): Promise<TagEntity> {
    const isTAgExists = await this.getByName(name);

    if (isTAgExists) {
      throw new ConflictException(`Tag with name ${name} already exists`);
    }

    const tagEntity = this.tagsRepository.create({ name });
    const tagOrm = await this.tagsRepository.save(tagEntity);

    return TagMapper.toDomain(tagOrm);
  }

  async createMany(newTags: CreateTagDto[]): Promise<TagEntity[]> {
    const newNames = newTags.map((tag) => tag.name);
    const tagsOrm = await this.tagsRepository.createMany(newNames);

    return tagsOrm.map(TagMapper.toDomain);
  }

  async updateById(id: number, newTagName: string): Promise<TagEntity> {
    const existingTag = await this.getById(id);

    if (!existingTag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    await this.tagsRepository.updateById(id, newTagName);
    return this.getById(id);
  }

  async updateByName(tagName: string, newTagName: string): Promise<TagEntity> {
    const existingTag = await this.getByName(tagName);

    if (!existingTag) {
      throw new NotFoundException(`Tag with name ${tagName} not found`);
    }

    await this.tagsRepository.updateByName(tagName, newTagName);
    return this.getByName(newTagName);
  }

  async removeById(id: number): Promise<TagEntity> {
    const tag = await this.getById(id);
    if (!tag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    } else {
      await this.tagsRepository.deleteById(id);
      return tag;
    }
  }

  async removeByName(name: string): Promise<TagEntity> {
    const existingTag = await this.getByName(name);

    if (!existingTag) {
      throw new NotFoundException(`Tag with name ${name} not found`);
    } else {
      await this.tagsRepository.deleteByName(name);
      return existingTag;
    }
  }
}
