import type { ApiResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export interface LessonTemplateDefinition {
  id: string;
  name: string;
  description: string;
  language: string;
  version: string;
  sectionCount: number;
  sections: Array<{
    blockKey: string;
    type: string;
    title: string;
    label: string;
    description: string;
    required: boolean;
  }>;
  blockKeyOrder: string[];
}

export async function listLessonTemplates() {
  const res = await apiClient.get<ApiResponse<LessonTemplateDefinition[]>>('/lesson-templates');
  return res.data.data;
}

export async function getLessonTemplate(templateId: string) {
  const res = await apiClient.get<ApiResponse<LessonTemplateDefinition>>(`/lesson-templates/${templateId}`);
  return res.data.data;
}

export async function applyLessonTemplate(lessonId: string, options?: { force?: boolean }) {
  const res = await apiClient.post<ApiResponse<{ lessonId: string; blocksCreated: number; topicId: string }>>(
    `/lesson-templates/python-standard/lessons/${lessonId}/apply`,
    options ?? {},
  );
  return res.data.data;
}

export async function applyCourseTemplate(courseSlug: string, options?: { force?: boolean }) {
  const res = await apiClient.post<
    ApiResponse<{ courseSlug: string; lessonsProcessed: number; blocksCreated: number }>
  >(`/lesson-templates/python-standard/courses/${courseSlug}/apply`, options ?? {});
  return res.data.data;
}

export async function getLessonTemplateStatus(lessonId: string) {
  const res = await apiClient.get<
    ApiResponse<{
      lessonId: string;
      hasTemplate: boolean;
      blockCount: number;
      expectedBlockCount: number;
      missingBlockKeys: string[];
    }>
  >(`/lesson-templates/python-standard/lessons/${lessonId}/status`);
  return res.data.data;
}
