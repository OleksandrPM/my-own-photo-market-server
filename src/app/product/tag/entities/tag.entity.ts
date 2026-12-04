import { BadRequestException } from '@nestjs/common';
import { TagState } from '../tag.types';
import { validateAndNormalizeTag } from '../tag.utils';

export class TagEntity {
  private constructor(private readonly state: TagState) {}

  static fromState(state: TagState): TagEntity {
    return new TagEntity(state);
  }

  get id(): number {
    return this.state.id;
  }

  get name(): string {
    return this.state.name;
  }

  rename(name: string): void {
    const result = validateAndNormalizeTag(name);

    if (!result.success) {
      throw new BadRequestException(result.error);
    }

    const normalizedName = result.value;

    this.state.name = normalizedName;
  }
}
