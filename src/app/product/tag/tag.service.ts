import { Injectable, NotFoundException } from '@nestjs/common';
import { TagEntity } from './entities/tag.entity';
import { TagsRepository } from 'src/app/infrastructure/data/database/tags/tags.repository';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagMapper } from './tag.mapper';
import { CreateManyTagsResult, CreateTagProps, InvalidTag } from './tag.types';
import { validateAndNormalizeTag } from './tag.utils';
import { TagNotFoundError } from './errors/tag-not-found.error';
import { InvalidTagNameError } from './errors/invalid-tag-name.error';
import { TagAlreadyExistsError } from './errors/tag-already-exists.error';

@Injectable()
export class TagService {
  constructor(private readonly tagsRepository: TagsRepository) {}

  async create({ name }: CreateTagProps): Promise<TagEntity> {
    const result = validateAndNormalizeTag(name);

    if (!result.success) {
      throw new InvalidTagNameError(name, result.error);
    }

    const normalizedName = result.value;

    const tagExists = await this.tagsRepository.existsByName(normalizedName);

    if (tagExists) {
      throw new TagAlreadyExistsError(normalizedName);
    }

    const tagOrmEntity = this.tagsRepository.create({ name: normalizedName });
    const tag = await this.tagsRepository.save(tagOrmEntity);

    return TagMapper.toDomain(tag);
  }

  async createMany(newTags: CreateTagDto[]): Promise<CreateManyTagsResult> {
    const invalid: InvalidTag[] = [];

    const validNames: string[] = [];

    // 1. Validation & normalization
    for (const tag of newTags) {
      const result = validateAndNormalizeTag(tag.name);

      if (!result.success) {
        invalid.push({
          name: tag.name,
          reason: result.error,
        });

        continue;
      }

      validNames.push(result.value);
    }

    // 2. Check duplicates in request
    const uniqueNames = new Set<string>();

    const duplicatesInRequest: string[] = [];

    for (const name of validNames) {
      if (uniqueNames.has(name)) {
        duplicatesInRequest.push(name);
        continue;
      }

      uniqueNames.add(name);
    }

    if (uniqueNames.size === 0) {
      return {
        created: [],
        invalid,
        duplicatesInRequest,
        duplicatesInDatabase: [],
      };
    }

    // 3. Check existing tags in DB
    const existingNames = await this.tagsRepository.findExistingNames([
      ...uniqueNames,
    ]);

    // 4. Filter existing in DB
    const namesToCreate = [...uniqueNames].filter(
      (name) => !existingNames.has(name),
    );

    // 5. Create
    const createdOrm =
      namesToCreate.length > 0
        ? await this.tagsRepository.createMany(namesToCreate)
        : [];

    return {
      created: createdOrm.map(TagMapper.toDomain),
      invalid,
      duplicatesInRequest,
      duplicatesInDatabase: [...existingNames],
    };
  }

  async getAll(): Promise<TagEntity[]> {
    const tags = await this.tagsRepository.findAll();

    return tags.map(TagMapper.toDomain);
  }

  async getById(id: number): Promise<TagEntity> {
    const tag = await this.tagsRepository.findById(id);

    if (!tag) {
      throw new TagNotFoundError({ id });
    }

    return TagMapper.toDomain(tag);
  }

  async getByName(name: string): Promise<TagEntity> {
    const tagOrm = await this.tagsRepository.findByName(name);

    if (!tagOrm) {
      throw new TagNotFoundError({ name });
    }

    return TagMapper.toDomain(tagOrm);
  }

  async updateById(id: number, newTagName: string): Promise<TagEntity> {
    const validatingResult = validateAndNormalizeTag(newTagName);

    if (!validatingResult.success) {
      throw new InvalidTagNameError(newTagName, validatingResult.error);
    }

    const existingTag = await this.tagsRepository.findByName(
      validatingResult.value,
    );

    if (existingTag && existingTag.id !== id) {
      throw new TagAlreadyExistsError(validatingResult.value);
    }

    const result = await this.tagsRepository.updateById(
      id,
      validatingResult.value,
    );

    if (!result.affected) {
      throw new TagNotFoundError({ id });
    }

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

    await this.tagsRepository.deleteById(id);

    return tag;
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
