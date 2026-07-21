import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NotificationListQuery } from '@learnverse/types';
import {
  createNotification,
  deleteNotification,
  getNotificationUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications-api';

const ROOT_KEY = 'notifications';

export function useNotifications(query: NotificationListQuery = {}, enabled = true) {
  return useQuery({
    queryKey: [ROOT_KEY, 'list', query],
    queryFn: () => listNotifications(query),
    enabled,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

export function useNotificationUnreadCount(enabled = true) {
  return useQuery({
    queryKey: [ROOT_KEY, 'unread-count'],
    queryFn: getNotificationUnreadCount,
    enabled,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

function invalidateNotificationQueries(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: [ROOT_KEY] });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => invalidateNotificationQueries(queryClient),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => invalidateNotificationQueries(queryClient),
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteNotification,
    onSuccess: () => invalidateNotificationQueries(queryClient),
  });
}

export function useCreateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createNotification,
    onSuccess: () => invalidateNotificationQueries(queryClient),
  });
}
