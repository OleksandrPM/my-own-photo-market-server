import { UserId } from 'src/types';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export interface ProfileState {
  id: UserId;
  email: string;
  username: string | null;
  role: UserRole;
  isVerified: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
