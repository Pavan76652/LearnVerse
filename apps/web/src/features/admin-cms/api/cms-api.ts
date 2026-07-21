import type {
  ApiResponse,
  CategoryItem,
  CertificateTemplateItem,
  CmsCourseWorkspace,
  CmsSearchResult,
  CreateCategoryRequest,
  CreateCertificateRequest,
  CreateQuizQuestionRequest,
  LessonAutosaveRequest,
  LessonBuilderPayload,
  LessonVersionItem,
  ReorderItem,
  SaveLessonBlocksRequest,
  UpdateCmsCourseRequest,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function searchCms(q: string, limit = 20) {
  const res = await apiClient.get<ApiResponse<CmsSearchResult>>('/cms/search', { params: { q, limit } });
  return res.data.data;
}

export async function listCategories() {
  const res = await apiClient.get<ApiResponse<CategoryItem[]>>('/cms/categories');
  return res.data.data;
}

export async function createCategory(input: CreateCategoryRequest) {
  const res = await apiClient.post<ApiResponse<CategoryItem>>('/cms/categories', input);
  return res.data.data;
}

export async function getCourseWorkspace(courseId: string) {
  const res = await apiClient.get<ApiResponse<CmsCourseWorkspace>>(`/cms/courses/${courseId}/workspace`);
  return res.data.data;
}

export async function updateCmsCourse(courseId: string, input: UpdateCmsCourseRequest) {
  const res = await apiClient.patch<ApiResponse<unknown>>(`/cms/courses/${courseId}`, input);
  return res.data.data;
}

export async function publishCourse(courseId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/courses/${courseId}/publish`);
  return res.data.data;
}

export async function unpublishCourse(courseId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/courses/${courseId}/unpublish`);
  return res.data.data;
}

export async function getLessonBuilder(lessonId: string) {
  const res = await apiClient.get<ApiResponse<LessonBuilderPayload>>(`/cms/lessons/${lessonId}/builder`);
  return res.data.data;
}

export async function saveLessonBlocks(lessonId: string, input: SaveLessonBlocksRequest) {
  const res = await apiClient.put<ApiResponse<unknown>>(`/cms/lessons/${lessonId}/blocks`, input);
  return res.data.data;
}

export async function saveLessonAutosave(lessonId: string, input: LessonAutosaveRequest) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/lessons/${lessonId}/autosave`, input);
  return res.data.data;
}

export async function publishLesson(lessonId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/lessons/${lessonId}/publish`);
  return res.data.data;
}

export async function unpublishLesson(lessonId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/lessons/${lessonId}/unpublish`);
  return res.data.data;
}

export async function listLessonVersions(lessonId: string) {
  const res = await apiClient.get<ApiResponse<LessonVersionItem[]>>(`/cms/lessons/${lessonId}/versions`);
  return res.data.data;
}

export async function restoreLessonVersion(lessonId: string, versionId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>(
    `/cms/lessons/${lessonId}/versions/${versionId}/restore`,
  );
  return res.data.data;
}

export async function reorderEntities(entity: string, items: ReorderItem[]) {
  const res = await apiClient.post<ApiResponse<{ ok: boolean }>>('/cms/reorder', { entity, items });
  return res.data.data;
}

export async function listCertificates(courseId: string) {
  const res = await apiClient.get<ApiResponse<CertificateTemplateItem[]>>(
    `/cms/courses/${courseId}/certificates`,
  );
  return res.data.data;
}

export async function createCertificate(courseId: string, input: CreateCertificateRequest) {
  const res = await apiClient.post<ApiResponse<CertificateTemplateItem>>(
    `/cms/courses/${courseId}/certificates`,
    input,
  );
  return res.data.data;
}

export async function createQuizQuestion(quizId: string, input: CreateQuizQuestionRequest) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/cms/quizzes/${quizId}/questions`, input);
  return res.data.data;
}
