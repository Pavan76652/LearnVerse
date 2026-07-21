import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCategory,
  createCertificate,
  createQuizQuestion,
  getCourseWorkspace,
  getLessonBuilder,
  listCategories,
  listCertificates,
  listLessonVersions,
  publishCourse,
  publishLesson,
  reorderEntities,
  restoreLessonVersion,
  saveLessonAutosave,
  saveLessonBlocks,
  searchCms,
  unpublishCourse,
  unpublishLesson,
  updateCmsCourse,
} from '../api/cms-api';

export function useCmsSearch(q: string) {
  return useQuery({
    queryKey: ['cms', 'search', q],
    queryFn: () => searchCms(q),
    enabled: q.trim().length >= 2,
  });
}

export function useCategories() {
  return useQuery({ queryKey: ['cms', 'categories'], queryFn: listCategories });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'categories'] }),
  });
}

export function useCourseWorkspace(courseId: string) {
  return useQuery({
    queryKey: ['cms', 'workspace', courseId],
    queryFn: () => getCourseWorkspace(courseId),
    enabled: Boolean(courseId),
  });
}

export function useUpdateCmsCourse(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof updateCmsCourse>[1]) => updateCmsCourse(courseId, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'workspace', courseId] }),
  });
}

export function usePublishCourse(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => publishCourse(courseId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'workspace', courseId] }),
  });
}

export function useUnpublishCourse(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unpublishCourse(courseId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'workspace', courseId] }),
  });
}

export function useLessonBuilder(lessonId: string) {
  return useQuery({
    queryKey: ['cms', 'lesson-builder', lessonId],
    queryFn: () => getLessonBuilder(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function useSaveLessonBlocks(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof saveLessonBlocks>[1]) => saveLessonBlocks(lessonId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-builder', lessonId] });
      void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-versions', lessonId] });
    },
  });
}

export function useLessonAutosave(lessonId: string) {
  return useMutation({
    mutationFn: (payloadJson: unknown) => saveLessonAutosave(lessonId, { payloadJson }),
  });
}

export function usePublishLesson(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => publishLesson(lessonId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-builder', lessonId] }),
  });
}

export function useUnpublishLesson(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unpublishLesson(lessonId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-builder', lessonId] }),
  });
}

export function useLessonVersions(lessonId: string) {
  return useQuery({
    queryKey: ['cms', 'lesson-versions', lessonId],
    queryFn: () => listLessonVersions(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function useRestoreLessonVersion(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (versionId: string) => restoreLessonVersion(lessonId, versionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-builder', lessonId] });
      void queryClient.invalidateQueries({ queryKey: ['cms', 'lesson-versions', lessonId] });
    },
  });
}

export function useReorder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entity, items }: { entity: string; items: Parameters<typeof reorderEntities>[1] }) =>
      reorderEntities(entity, items),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms'] }),
  });
}

export function useCertificates(courseId: string) {
  return useQuery({
    queryKey: ['cms', 'certificates', courseId],
    queryFn: () => listCertificates(courseId),
    enabled: Boolean(courseId),
  });
}

export function useCreateCertificate(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof createCertificate>[1]) => createCertificate(courseId, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms', 'certificates', courseId] }),
  });
}

export function useCreateQuizQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, ...input }: Parameters<typeof createQuizQuestion>[1] & { quizId: string }) =>
      createQuizQuestion(quizId, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['cms'] }),
  });
}
