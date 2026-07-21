import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBookmark,
  createHighlight,
  createNote,
  createReminder,
  deleteBookmark,
  deleteHighlight,
  deleteNote,
  deleteReminder,
  dismissReminder,
  endRevisionSession,
  exportNotes,
  getDueFlashcards,
  getRevisionHub,
  listNotes,
  reviewFlashcard,
  searchNotes,
  startRevisionSession,
  togglePinBookmark,
  togglePinNote,
  updateNote,
} from '../api/notes-revision-api';

const KEY = ['notes-revision'];

export function useRevisionHub() {
  return useQuery({ queryKey: [...KEY, 'hub'], queryFn: getRevisionHub });
}

export function useNotes(params?: { lessonId?: string; isRevision?: boolean }) {
  return useQuery({ queryKey: [...KEY, 'notes', params], queryFn: () => listNotes(params) });
}

export function useSearchNotes(q: string) {
  return useQuery({
    queryKey: [...KEY, 'search', q],
    queryFn: () => searchNotes(q),
    enabled: q.length >= 2,
  });
}

export function useDueFlashcards() {
  return useQuery({ queryKey: [...KEY, 'flashcards', 'due'], queryFn: getDueFlashcards });
}

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: KEY });
}

export function useCreateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createNote,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ noteId, input }: { noteId: string; input: Parameters<typeof updateNote>[1] }) =>
      updateNote(noteId, input),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteNote,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useTogglePinNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: togglePinNote,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useExportNotes() {
  return useMutation({ mutationFn: exportNotes });
}

export function useCreateBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createBookmark,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDeleteBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteBookmark,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useTogglePinBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: togglePinBookmark,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useCreateHighlight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHighlight,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDeleteHighlight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteHighlight,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useReviewFlashcard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reviewFlashcard,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useStartRevisionSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: startRevisionSession,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useEndRevisionSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, notes }: { sessionId: string; notes?: string }) =>
      endRevisionSession(sessionId, { notes }),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReminder,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDismissReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: dismissReminder,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReminder,
    onSuccess: () => invalidateAll(qc),
  });
}
