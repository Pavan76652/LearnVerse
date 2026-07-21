import type {
  AdminUserListItem,
  AdminUserListQuery,
  AdminUserListResult,
  ApiResponse,
  UpdateUserStatusRequest,
  User,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function listAdminUsers(query: AdminUserListQuery = {}): Promise<AdminUserListResult> {
  const res = await apiClient.get<ApiResponse<AdminUserListResult>>('/users', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      ...(query.search ? { search: query.search } : {}),
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { status: query.status } : {}),
    },
  });
  return res.data.data;
}

export async function getAdminUser(userId: string): Promise<User> {
  const res = await apiClient.get<ApiResponse<User>>(`/users/${userId}`);
  return res.data.data;
}

export async function updateAdminUserStatus(
  userId: string,
  body: UpdateUserStatusRequest,
): Promise<User> {
  const res = await apiClient.patch<ApiResponse<User>>(`/users/${userId}/status`, body);
  return res.data.data;
}

export type { AdminUserListItem };
