import type {
  AnnouncementItem,
  AnnouncementListQuery,
  AnnouncementListResult,
  AnnouncementPreview,
  ApiResponse,
  CreateAnnouncementInput,
  ScheduleAnnouncementInput,
  SendAnnouncementResult,
  UpdateAnnouncementInput,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function listAnnouncements(
  query: AnnouncementListQuery = {},
): Promise<AnnouncementListResult> {
  const res = await apiClient.get<ApiResponse<AnnouncementListResult>>('/announcements', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { search: query.search } : {}),
    },
  });
  return res.data.data;
}

export async function getAnnouncement(id: string): Promise<AnnouncementItem> {
  const res = await apiClient.get<ApiResponse<AnnouncementItem>>(`/announcements/${id}`);
  return res.data.data;
}

export async function createAnnouncement(
  input: CreateAnnouncementInput,
): Promise<AnnouncementItem | SendAnnouncementResult> {
  const res = await apiClient.post<ApiResponse<AnnouncementItem | SendAnnouncementResult>>(
    '/announcements',
    input,
  );
  return res.data.data;
}

export async function updateAnnouncement(
  id: string,
  input: UpdateAnnouncementInput,
): Promise<AnnouncementItem> {
  const res = await apiClient.patch<ApiResponse<AnnouncementItem>>(
    `/announcements/${id}`,
    input,
  );
  return res.data.data;
}

export async function deleteAnnouncement(id: string): Promise<{ id: string }> {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/announcements/${id}`);
  return res.data.data;
}

export async function scheduleAnnouncement(
  id: string,
  input: ScheduleAnnouncementInput,
): Promise<AnnouncementItem> {
  const res = await apiClient.post<ApiResponse<AnnouncementItem>>(
    `/announcements/${id}/schedule`,
    input,
  );
  return res.data.data;
}

export async function previewAnnouncement(id: string): Promise<AnnouncementPreview> {
  const res = await apiClient.get<ApiResponse<AnnouncementPreview>>(
    `/announcements/${id}/preview`,
  );
  return res.data.data;
}

export async function sendAnnouncement(id: string): Promise<SendAnnouncementResult> {
  const res = await apiClient.post<ApiResponse<SendAnnouncementResult>>(
    `/announcements/${id}/send`,
  );
  return res.data.data;
}
