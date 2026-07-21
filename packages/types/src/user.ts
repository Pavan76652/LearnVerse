export type UserRole = 'student' | 'instructor' | 'admin' | 'super_admin';

export type UserTheme = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  bio: string | null;
  role: UserRole;
  emailVerified: boolean;
  theme: UserTheme;
  timezone: string;
  locale: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}
