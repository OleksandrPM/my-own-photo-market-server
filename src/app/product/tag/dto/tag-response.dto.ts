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

  static fromEntity(entity: TagEntity): TagResponseDto {
    return Object.assign(new TagResponseDto(), {
      id: entity.id,
      name: entity.name,
    });
  }
}
