import type { ApiResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export interface CurriculumStructureLesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  sortOrder: number;
  publishStatus: string;
}

export interface CurriculumStructureModule {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  chapterCount: number;
  lessonCount: number;
  publishedLessons: number;
  draftLessons: number;
  estimatedMinutes: number;
  difficulty: string | null;
  lessons: CurriculumStructureLesson[];
}

export interface CurriculumStructureResponse {
  course: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    totalModules: number;
    totalChapters: number;
    totalLessons: number;
    estimatedMinutes: number;
  };
  modules: CurriculumStructureModule[];
}

export interface ModuleProgressItem {
  moduleId: string;
  moduleTitle: string;
  sortOrder: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  progressPct: number;
  totalMinutes: number;
  completedMinutes: number;
}

export interface AdminCurriculumOverview extends CurriculumStructureResponse {
  stats: {
    enrollments: number;
    lessonsInDb: number;
    contentStatus: string;
  };
}

export async function getPythonCompleteStructure() {
  const res = await apiClient.get<ApiResponse<CurriculumStructureResponse>>(
    '/curriculum/python-complete/structure',
  );
  return res.data.data;
}

export async function getModuleProgress() {
  const res = await apiClient.get<ApiResponse<ModuleProgressItem[]>>(
    '/curriculum/python-complete/progress',
  );
  return res.data.data;
}

export async function getAdminCurriculumOverview() {
  const res = await apiClient.get<ApiResponse<AdminCurriculumOverview>>(
    '/curriculum/python-complete/admin',
  );
  return res.data.data;
}
