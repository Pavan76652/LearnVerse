import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminUserListQuery } from '@learnverse/types';
import { getAdminUser, listAdminUsers, updateAdminUserStatus } from '../api/users-api';

export function adminUsersQueryKey(query: AdminUserListQuery) {
  return ['admin-users', query] as const;
}

export function useAdminUsers(query: AdminUserListQuery) {
  return useQuery({
    queryKey: adminUsersQueryKey(query),
    queryFn: () => listAdminUsers(query),
    placeholderData: (previous) => previous,
  });
}

export function useAdminUser(userId: string | null) {
  return useQuery({
    queryKey: ['admin-users', 'detail', userId],
    queryFn: () => getAdminUser(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      updateAdminUserStatus(userId, { isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });
}
