export interface TagEntityProps {
  id: number;
  name: string;
}

export class TagEntity {
  private constructor(private readonly props: TagEntityProps) {}

  private static validateAndNormalizeName(name: string): string {
    const normalizedName = name.trim();

    if (!normalizedName) {
      throw new Error('Tag name cannot be empty');
    }

    return normalizedName;
  }

  static create(props: TagEntityProps): TagEntity {
    return new TagEntity({
      ...props,
      name: this.validateAndNormalizeName(props.name),
    });
  }

  rename(name: string): void {
    this.props.name = TagEntity.validateAndNormalizeName(name);
  }

  toJSON(): TagEntityProps {
    return { ...this.props };
  }

  get id(): number {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }
}
