import type {
  AdminCourseSummary,
  AdminLessonListResult,
  ApiResponse,
  CatalogCourseSummary,
  CourseLandingDetail,
  CourseStatus,
  CourseSummary,
  XpAwardResult,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export interface PaginatedCourses<T = CourseSummary> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export async function listCourses(params?: { page?: number; limit?: number; search?: string }) {
  const res = await apiClient.get<ApiResponse<PaginatedCourses<CatalogCourseSummary>>>('/courses', {
    params,
  });
  return res.data.data;
}

export async function getCourseBySlug(slug: string) {
  const res = await apiClient.get<ApiResponse<unknown>>(`/courses/${slug}`);
  return res.data.data;
}

export async function getCourseLanding(slug: string) {
  const res = await apiClient.get<ApiResponse<CourseLandingDetail>>(`/courses/${slug}/landing`);
  return res.data.data;
}

export async function enrollInCourse(courseId: string) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/enroll', { courseId });
  return res.data.data;
}

export async function listMyEnrollments() {
  const res = await apiClient.get<ApiResponse<unknown[]>>('/courses/me/enrollments');
  return res.data.data;
}

export async function getLearnerStats() {
  const res = await apiClient.get<ApiResponse<unknown>>('/courses/me/stats');
  return res.data.data;
}

export async function getLessonWorkspace(lessonId: string) {
  const res = await apiClient.get<ApiResponse<unknown>>(`/courses/lessons/${lessonId}/workspace`);
  return res.data.data;
}

export async function getCourseLessonProgress(slug: string) {
  const res = await apiClient.get<
    ApiResponse<{
      courseId: string;
      items: Array<{ lessonId: string; status: string; completionPct: number }>;
    }>
  >(`/courses/${slug}/lesson-progress`);
  return res.data.data;
}

export async function updateLessonProgress(input: {
  lessonId: string;
  status?: 'not_started' | 'in_progress' | 'completed';
  completionPct?: number;
  timeSpentSeconds: number;
}) {
  const res = await apiClient.post<
    ApiResponse<{ progress: unknown; xpAward: XpAwardResult | null }>
  >('/courses/lessons/progress', input);
  return res.data.data;
}

export async function submitQuizAttempt(input: {
  lessonId: string;
  quizId: string;
  score: number;
  answersJson?: unknown;
}) {
  const res = await apiClient.post<
    ApiResponse<{ attempt: unknown; xpAward: XpAwardResult | null }>
  >('/courses/quizzes/attempts', input);
  return res.data.data;
}

export async function submitAssignment(input: {
  assignmentId: string;
  lessonId?: string;
  content?: string;
  contentJson?: unknown;
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/assignments/submissions', input);
  return res.data.data;
}

export async function submitProject(input: {
  lessonId?: string;
  miniProjectId?: string;
  capstoneProjectId?: string;
  content?: string;
  repositoryUrl?: string;
  demoUrl?: string;
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/projects/submissions', input);
  return res.data.data;
}

export async function upsertLessonNote(input: { lessonId: string; content: string }) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/notes', input);
  return res.data.data;
}

export async function addBookmark(input: {
  lessonId: string;
  topicId?: string;
  contentBlockId?: string;
  note?: string;
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/bookmarks', input);
  return res.data.data;
}

export async function addComment(input: {
  lessonId: string;
  topicId?: string;
  parentId?: string;
  body: string;
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/comments', input);
  return res.data.data;
}

export async function createRevisionSession(input: {
  courseId: string;
  lessonId?: string;
  durationSeconds: number;
  notes?: string;
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/revision-sessions', input);
  return res.data.data;
}

export async function listAdminCourses(params?: { page?: number; limit?: number; search?: string; status?: string }) {
  const res = await apiClient.get<ApiResponse<PaginatedCourses<AdminCourseSummary>>>(
    '/courses/admin/courses',
    { params },
  );
  return res.data.data;
}

export async function createCourse(input: {
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  coverImageUrl?: string;
  estimatedMinutes?: number;
  difficulty?: string;
  tags?: string[];
}) {
  const res = await apiClient.post<ApiResponse<unknown>>('/courses/admin/courses', input);
  return res.data.data;
}

export async function getAdminCourse(courseId: string) {
  const res = await apiClient.get<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}`);
  return res.data.data;
}

export async function updateCourse(courseId: string, input: Record<string, unknown>) {
  const res = await apiClient.patch<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}`, input);
  return res.data.data;
}

export async function updateCourseStatus(courseId: string, status: CourseStatus) {
  const res = await apiClient.patch<ApiResponse<CourseSummary>>(
    `/courses/admin/courses/${courseId}`,
    { status },
  );
  return res.data.data;
}

export async function deleteCourse(courseId: string) {
  const res = await apiClient.delete<ApiResponse<CourseSummary>>(
    `/courses/admin/courses/${courseId}`,
  );
  return res.data.data;
}

export async function duplicateCourse(courseId: string) {
  const res = await apiClient.post<ApiResponse<CourseSummary>>(
    `/courses/admin/courses/${courseId}/duplicate`,
  );
  return res.data.data;
}

export async function createModule(courseId: string, input: { title: string; description?: string; sortOrder: number }) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/modules`, input);
  return res.data.data;
}

export async function createChapter(
  courseId: string,
  input: { moduleId: string; title: string; description?: string; sortOrder: number },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/chapters`, input);
  return res.data.data;
}

export async function createLesson(
  courseId: string,
  input: {
    chapterId: string;
    slug: string;
    title: string;
    summary?: string;
    estimatedMinutes: number;
    revisionEnabled: boolean;
    sortOrder: number;
  },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/lessons`, input);
  return res.data.data;
}

export async function listAdminLessons(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'draft' | 'published';
  courseId?: string;
}) {
  const res = await apiClient.get<ApiResponse<AdminLessonListResult>>('/courses/admin/lessons', {
    params,
  });
  return res.data.data;
}

export async function updateLesson(
  lessonId: string,
  input: {
    slug?: string;
    title?: string;
    summary?: string;
    estimatedMinutes?: number;
    revisionEnabled?: boolean;
    sortOrder?: number;
  },
) {
  const res = await apiClient.patch<ApiResponse<unknown>>(
    `/courses/admin/lessons/${lessonId}`,
    input,
  );
  return res.data.data;
}

export async function deleteLesson(lessonId: string) {
  const res = await apiClient.delete<ApiResponse<unknown>>(`/courses/admin/lessons/${lessonId}`);
  return res.data.data;
}

export async function duplicateLesson(lessonId: string) {
  const res = await apiClient.post<ApiResponse<{ id: string }>>(
    `/courses/admin/lessons/${lessonId}/duplicate`,
  );
  return res.data.data;
}

export async function createTopic(
  courseId: string,
  input: { lessonId: string; title: string; description?: string; sortOrder: number },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/topics`, input);
  return res.data.data;
}

export async function createContentBlock(
  courseId: string,
  input: {
    topicId: string;
    type:
      | 'markdown'
      | 'rich_text'
      | 'image'
      | 'video'
      | 'animation'
      | 'interactive_diagram'
      | 'flowchart'
      | 'code_editor'
      | 'ai_tutor';
    title?: string;
    content?: string;
    contentJson?: unknown;
    assetUrl?: string;
    metadata?: unknown;
    sortOrder: number;
  },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/content-blocks`, input);
  return res.data.data;
}

export async function createQuiz(
  courseId: string,
  input: {
    lessonId: string;
    title: string;
    passingScore: number;
    maxAttempts: number;
    sortOrder: number;
  },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/quizzes`, input);
  return res.data.data;
}

export async function createAssignment(
  courseId: string,
  input: { lessonId?: string; title: string; instructions: string; dueAt?: string; maxScore: number },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/assignments`, input);
  return res.data.data;
}

export async function createMiniProject(
  courseId: string,
  input: { lessonId?: string; title: string; brief: string; rubricJson?: unknown; maxScore: number },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/mini-projects`, input);
  return res.data.data;
}

export async function createCapstoneProject(
  courseId: string,
  input: { title: string; brief: string; rubricJson?: unknown; maxScore: number },
) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/admin/courses/${courseId}/capstone-projects`, input);
  return res.data.data;
}
