import { TagEntity } from './entities/tag.entity';

export interface TagState {
  id: number;
  name: string;
}

export type CreateTagProps = Pick<TagState, 'name'>;

export type RenameTagProps = Pick<TagState, 'name'>;

export interface InvalidTag {
  name: string;
  reason: string;
}

export interface CreateManyTagsResult {
  created: TagEntity[];
  invalid: InvalidTag[];
  duplicatesInRequest: string[];
  duplicatesInDatabase: string[];
}
