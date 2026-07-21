import type {
  ApiResponse,
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  User,
  VerifyEmailRequest,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
  return res.data.data;
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
  return res.data.data;
}

export async function refresh(): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh');
  return res.data.data;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function forgotPassword(data: ForgotPasswordRequest): Promise<void> {
  await apiClient.post('/auth/forgot-password', data);
}

export async function resetPassword(data: ResetPasswordRequest): Promise<void> {
  await apiClient.post('/auth/reset-password', data);
}

export async function verifyEmail(data: VerifyEmailRequest): Promise<void> {
  await apiClient.post('/auth/verify-email', data);
}

export async function resendVerification(): Promise<void> {
  await apiClient.post('/auth/resend-verification');
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get<ApiResponse<User>>('/users/me');
  return res.data.data;
}

export async function updateProfile(data: UpdateProfileRequest): Promise<User> {
  const res = await apiClient.patch<ApiResponse<User>>('/users/me', data);
  return res.data.data;
}

export async function changePassword(data: ChangePasswordRequest): Promise<void> {
  await apiClient.post('/users/me/password', data);
}

function getOAuthUrl(provider: 'google' | 'github'): string {
  const base = (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/$/, '') ?? '';
  return `${base}/api/v1/auth/${provider}`;
}

export function getGoogleOAuthUrl(): string {
  return getOAuthUrl('google');
}

export function getGitHubOAuthUrl(): string {
  return getOAuthUrl('github');
}
