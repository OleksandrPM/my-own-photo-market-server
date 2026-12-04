import { ProfileState } from '../profile.types';

export class ProfileEntity {
  private constructor(private readonly state: ProfileState) {}

  static create(props: ProfileState): ProfileEntity {
    if (!props.email) {
      throw new Error('Profile email is required');
    }

    return new ProfileEntity(props);
  }

  get id() {
    return this.state.id;
  }

  get email() {
    return this.state.email;
  }

  get username() {
    return this.state.username;
  }

  get role() {
    return this.state.role;
  }

  get isVerified() {
    return this.state.isVerified;
  }

  get deletedAt() {
    return this.state.deletedAt;
  }

  get createdAt() {
    return this.state.createdAt;
  }

  get updatedAt() {
    return this.state.updatedAt;
  }

  verify() {
    if (this.state.isVerified) {
      return this;
    }

    return ProfileEntity.create({
      ...this.state,
      isVerified: true,
    });
  }

  changeUsername(username: string | null) {
    return ProfileEntity.create({
      ...this.state,
      username,
    });
  }

  toJSON(): ProfileState {
    return { ...this.state };
  }
}
