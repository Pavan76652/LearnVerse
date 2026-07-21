import type { User, UserRole } from './user.js';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
  username?: string;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  expiresIn: number;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface UpdateProfileRequest {
  displayName?: string;
  username?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  timezone?: string;
  locale?: string;
  theme?: 'light' | 'dark' | 'system';
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface UserPublic {
  id: string;
  email: string;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  role: UserRole;
  emailVerified: boolean;
}
