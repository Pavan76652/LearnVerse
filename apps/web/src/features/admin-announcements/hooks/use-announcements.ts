import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AnnouncementListQuery,
  CreateAnnouncementInput,
  ScheduleAnnouncementInput,
  UpdateAnnouncementInput,
} from '@learnverse/types';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  listAnnouncements,
  previewAnnouncement,
  scheduleAnnouncement,
  sendAnnouncement,
  updateAnnouncement,
} from '../api/announcements-api';

const ROOT = 'admin-announcements';

export function useAnnouncements(query: AnnouncementListQuery = {}) {
  return useQuery({
    queryKey: [ROOT, 'list', query],
    queryFn: () => listAnnouncements(query),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });
}

export function useAnnouncement(id: string | null) {
  return useQuery({
    queryKey: [ROOT, 'detail', id],
    queryFn: () => getAnnouncement(id!),
    enabled: Boolean(id),
  });
}

export function useAnnouncementPreview(id: string | null, enabled = true) {
  return useQuery({
    queryKey: [ROOT, 'preview', id],
    queryFn: () => previewAnnouncement(id!),
    enabled: Boolean(id) && enabled,
  });
}

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: [ROOT] });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAnnouncementInput) => createAnnouncement(input),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAnnouncementInput }) =>
      updateAnnouncement(id, input),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useScheduleAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ScheduleAnnouncementInput }) =>
      scheduleAnnouncement(id, input),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useSendAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendAnnouncement,
    onSuccess: () => invalidateAll(queryClient),
  });
}
