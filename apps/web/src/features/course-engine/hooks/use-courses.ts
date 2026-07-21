import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../auth/stores/auth.store';
import * as coursesApi from '../api/courses-api';

export const courseQueryKeys = {
  courses: ['courses'] as const,
  course: (slug: string) => ['course', slug] as const,
  courseLanding: (slug: string) => ['course-landing', slug] as const,
  lessonProgress: (slug: string) => ['course-lesson-progress', slug] as const,
  workspace: (lessonId: string) => ['workspace', lessonId] as const,
  enrollments: ['my-enrollments'] as const,
  stats: ['learner-stats'] as const,
  adminCourses: ['admin-courses'] as const,
  adminCourse: (courseId: string) => ['admin-course', courseId] as const,
};

export function useCourses(params?: { page?: number; limit?: number; search?: string }) {
  return useQuery({
    queryKey: [...courseQueryKeys.courses, params] as const,
    queryFn: () => coursesApi.listCourses(params),
  });
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: courseQueryKeys.course(slug),
    queryFn: () => coursesApi.getCourseBySlug(slug),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useCourseLanding(slug: string) {
  return useQuery({
    queryKey: courseQueryKeys.courseLanding(slug),
    queryFn: () => coursesApi.getCourseLanding(slug),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useMyEnrollments() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: courseQueryKeys.enrollments,
    queryFn: () => coursesApi.listMyEnrollments(),
    enabled: isAuthenticated,
  });
}

export function useLearnerStats() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: courseQueryKeys.stats,
    queryFn: () => coursesApi.getLearnerStats(),
    enabled: isAuthenticated,
  });
}

export function useEnrollInCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (courseId: string) => coursesApi.enrollInCourse(courseId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courseQueryKeys.enrollments }),
        queryClient.invalidateQueries({ queryKey: courseQueryKeys.courses }),
      ]);
    },
  });
}

export function useLessonWorkspace(lessonId: string) {
  return useQuery({
    queryKey: courseQueryKeys.workspace(lessonId),
    queryFn: () => coursesApi.getLessonWorkspace(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function useCourseLessonProgress(slug: string) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: courseQueryKeys.lessonProgress(slug),
    queryFn: () => coursesApi.getCourseLessonProgress(slug),
    enabled: Boolean(slug) && isAuthenticated,
  });
}

export function useAdminCourses(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: [...courseQueryKeys.adminCourses, params] as const,
    queryFn: () => coursesApi.listAdminCourses(params),
  });
}

export function useAdminCourse(courseId: string) {
  return useQuery({
    queryKey: courseQueryKeys.adminCourse(courseId),
    queryFn: () => coursesApi.getAdminCourse(courseId),
    enabled: Boolean(courseId),
  });
}
