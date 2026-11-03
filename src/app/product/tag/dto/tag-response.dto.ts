import { ApiProperty } from '@nestjs/swagger';
import { TagEntity } from '../entities/tag.entity';

export class TagResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Tag identifier',
  })
  id!: number;

  @ApiProperty({
    example: 'nestjs',
    description: 'Tag name',
  })
  name!: string;

  static fromEntity(tag: TagEntity): TagResponseDto {
    return {
      id: tag.id,
      name: tag.name,
    };
  }

  static fromEntities(tags: readonly TagEntity[]): TagResponseDto[] {
    return tags.map((tag) => TagResponseDto.fromEntity(tag));
  }
}
