import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  completeTutor,
  getTutorSession,
  getTutorUsage,
  listTutorSessions,
  updateTutorSession,
} from '../api/ai-tutor-api';

export function useTutorUsage() {
  return useQuery({
    queryKey: ['ai-tutor', 'usage'],
    queryFn: getTutorUsage,
    staleTime: 30_000,
  });
}

export function useTutorSessions(lessonId?: string, contentBlockId?: string) {
  return useQuery({
    queryKey: ['ai-tutor', 'sessions', lessonId, contentBlockId],
    queryFn: () => listTutorSessions({ lessonId, contentBlockId }),
    enabled: Boolean(lessonId),
  });
}

export function useTutorSession(sessionId?: string) {
  return useQuery({
    queryKey: ['ai-tutor', 'session', sessionId],
    queryFn: () => getTutorSession(sessionId!),
    enabled: Boolean(sessionId),
  });
}

export function useCompleteTutor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeTutor,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ['ai-tutor', 'usage'] });
      void queryClient.invalidateQueries({ queryKey: ['ai-tutor', 'sessions'] });
      void queryClient.invalidateQueries({ queryKey: ['ai-tutor', 'session', result.sessionId] });
    },
  });
}

export function useUpdateTutorSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      ...input
    }: Parameters<typeof updateTutorSession>[1] & { sessionId: string }) =>
      updateTutorSession(sessionId, input),
    onSuccess: (session) => {
      void queryClient.invalidateQueries({ queryKey: ['ai-tutor', 'session', session.id] });
      void queryClient.invalidateQueries({ queryKey: ['ai-tutor', 'sessions'] });
    },
  });
}
