import type {
  ApiResponse,
  CreateNotificationInput,
  NotificationItem,
  NotificationListQuery,
  NotificationListResult,
  NotificationUnreadCount,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function listNotifications(
  query: NotificationListQuery = {},
): Promise<NotificationListResult> {
  const res = await apiClient.get<ApiResponse<NotificationListResult>>('/notifications', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.category ? { category: query.category } : {}),
      ...(typeof query.isRead === 'boolean' ? { isRead: String(query.isRead) } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
    },
  });
  return res.data.data;
}

export async function getNotificationUnreadCount(): Promise<NotificationUnreadCount> {
  const res = await apiClient.get<ApiResponse<NotificationUnreadCount>>(
    '/notifications/unread-count',
  );
  return res.data.data;
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const res = await apiClient.patch<ApiResponse<NotificationItem>>(
    `/notifications/${id}/read`,
  );
  return res.data.data;
}

export async function markAllNotificationsRead(): Promise<{ updated: number }> {
  const res = await apiClient.post<ApiResponse<{ updated: number }>>(
    '/notifications/read-all',
  );
  return res.data.data;
}

export async function deleteNotification(id: string): Promise<{ id: string }> {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/notifications/${id}`);
  return res.data.data;
}

export async function createNotification(
  input: Omit<CreateNotificationInput, 'userId'> & { userId?: string },
): Promise<NotificationItem> {
  const res = await apiClient.post<ApiResponse<NotificationItem>>('/notifications', input);
  return res.data.data;
}
