import { apiClient } from '../../../lib/api-client';
import type {
  ContentBlockRecord,
  ContentBlockType,
  ReorderBlocksRequest,
  CreateContentBlockRequest,
  CreateLessonSectionRequest,
  LessonSectionRecord,
  ReorderLessonSectionsRequest,
  UpdateLessonSectionRequest,
} from '@learnverse/content-engine';
import type { LessonSectionsResult } from '@learnverse/types';

const BASE = '/content-engine';

export async function listBlockTypes() {
  const { data } = await apiClient.get(`${BASE}/types`);
  return data.data;
}

export async function saveTopicBlocks(topicId: string, blocks: ContentBlockRecord[]) {
  const { data } = await apiClient.put(`${BASE}/blocks/save`, {
    topicId,
    blocks: blocks.map((b, index) => ({
      id: b.id.startsWith('temp-') ? undefined : b.id,
      type: b.type,
      title: b.title,
      payload: b.payload,
      sortOrder: index,
      status: b.status,
    })),
  });
  return data.data as ContentBlockRecord[];
}

export async function reorderBlocks(input: ReorderBlocksRequest) {
  const { data } = await apiClient.post(`${BASE}/blocks/reorder`, input);
  return data.data as ContentBlockRecord[];
}

export async function autosaveLessonBlocks(lessonId: string, payload: { topicId: string; blocks: ContentBlockRecord[] }) {
  const { data } = await apiClient.post(`${BASE}/lessons/${lessonId}/autosave`, payload);
  return data.data;
}

export async function listLibraryBlocks(type?: ContentBlockType) {
  const { data } = await apiClient.get(`${BASE}/library`, { params: type ? { type } : undefined });
  return data.data;
}

export async function cloneLibraryBlock(libraryId: string, topicId: string, sortOrder?: number) {
  const { data } = await apiClient.post(`${BASE}/library/${libraryId}/clone`, { topicId, sortOrder });
  return data.data as ContentBlockRecord;
}

export async function publishTopicBlocks(topicId: string) {
  const { data } = await apiClient.post(`${BASE}/topics/${topicId}/publish`);
  return data.data;
}

export async function createBlock(type: ContentBlockType, input: Omit<CreateContentBlockRequest, 'type'>) {
  const path = type.replace(/_/g, '-');
  const { data } = await apiClient.post(`${BASE}/${path}`, input);
  return data.data as ContentBlockRecord;
}

export async function listLessonSections(lessonId: string) {
  const { data } = await apiClient.get(`${BASE}/lessons/${lessonId}/sections`);
  return data.data as LessonSectionsResult;
}

export async function scaffoldLessonSections(lessonId: string) {
  const { data } = await apiClient.post(`${BASE}/lessons/${lessonId}/sections/scaffold`);
  return data.data as LessonSectionsResult;
}

export async function createLessonSection(input: CreateLessonSectionRequest) {
  const { data } = await apiClient.post(`${BASE}/sections`, input);
  return data.data as LessonSectionRecord;
}

export async function updateLessonSection(sectionId: string, input: UpdateLessonSectionRequest) {
  const { data } = await apiClient.patch(`${BASE}/sections/${sectionId}`, input);
  return data.data as LessonSectionRecord;
}

export async function deleteLessonSection(sectionId: string) {
  const { data } = await apiClient.delete(`${BASE}/sections/${sectionId}`);
  return data.data as { id: string };
}

export async function reorderLessonSections(input: ReorderLessonSectionsRequest) {
  const { data } = await apiClient.post(`${BASE}/sections/reorder`, input);
  return data.data as LessonSectionRecord[];
}

export async function assignBlockToSection(
  blockId: string,
  sectionId: string | null,
  sortOrder?: number,
) {
  const { data } = await apiClient.post(`${BASE}/sections/assign-block`, {
    blockId,
    sectionId,
    sortOrder,
  });
  return data.data as { blockId: string; sectionId: string | null };
}
