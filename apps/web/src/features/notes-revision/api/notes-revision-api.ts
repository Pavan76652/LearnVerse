import type {
  ApiResponse,
  BookmarkItem,
  CreateBookmarkRequest,
  CreateHighlightRequest,
  CreateReminderRequest,
  CreateUserNoteRequest,
  ExportNotesResponse,
  FlashcardDueItem,
  NoteHighlightItem,
  RevisionHub,
  RevisionReminderItem,
  RevisionSessionItem,
  UpdateUserNoteRequest,
  UserNoteItem,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getRevisionHub() {
  const res = await apiClient.get<ApiResponse<RevisionHub>>('/notes-revision/hub');
  return res.data.data;
}

export async function listNotes(params?: {
  lessonId?: string;
  isRevision?: boolean;
  pinnedOnly?: boolean;
}) {
  const res = await apiClient.get<ApiResponse<UserNoteItem[]>>('/notes-revision/notes', { params });
  return res.data.data;
}

export async function searchNotes(q: string) {
  const res = await apiClient.get<ApiResponse<UserNoteItem[]>>('/notes-revision/notes/search', {
    params: { q },
  });
  return res.data.data;
}

export async function createNote(input: CreateUserNoteRequest) {
  const res = await apiClient.post<ApiResponse<UserNoteItem>>('/notes-revision/notes', input);
  return res.data.data;
}

export async function updateNote(noteId: string, input: UpdateUserNoteRequest) {
  const res = await apiClient.patch<ApiResponse<UserNoteItem>>(`/notes-revision/notes/${noteId}`, input);
  return res.data.data;
}

export async function deleteNote(noteId: string) {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/notes-revision/notes/${noteId}`);
  return res.data.data;
}

export async function togglePinNote(noteId: string) {
  const res = await apiClient.post<ApiResponse<UserNoteItem>>(`/notes-revision/notes/${noteId}/pin`);
  return res.data.data;
}

export async function exportNotes() {
  const res = await apiClient.get<ApiResponse<ExportNotesResponse>>('/notes-revision/notes/export');
  return res.data.data;
}

export async function summarizeNote(input: {
  title?: string;
  content: string;
  courseId?: string;
  lessonId?: string;
}) {
  const res = await apiClient.post<ApiResponse<{ summary: string }>>('/notes-revision/notes/summary', input);
  return res.data.data;
}

export async function createBookmark(input: CreateBookmarkRequest) {
  const res = await apiClient.post<ApiResponse<BookmarkItem>>('/notes-revision/bookmarks', input);
  return res.data.data;
}

export async function deleteBookmark(bookmarkId: string) {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/notes-revision/bookmarks/${bookmarkId}`);
  return res.data.data;
}

export async function togglePinBookmark(bookmarkId: string) {
  const res = await apiClient.post<ApiResponse<BookmarkItem>>(`/notes-revision/bookmarks/${bookmarkId}/pin`);
  return res.data.data;
}

export async function createHighlight(input: CreateHighlightRequest) {
  const res = await apiClient.post<ApiResponse<NoteHighlightItem>>('/notes-revision/highlights', input);
  return res.data.data;
}

export async function deleteHighlight(highlightId: string) {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(
    `/notes-revision/highlights/${highlightId}`,
  );
  return res.data.data;
}

export async function getDueFlashcards() {
  const res = await apiClient.get<ApiResponse<FlashcardDueItem[]>>('/notes-revision/flashcards/due');
  return res.data.data;
}

export async function reviewFlashcard(input: { flashcardId: string; knewAnswer: boolean; quality?: number }) {
  const res = await apiClient.post<ApiResponse<FlashcardDueItem | null>>(
    '/notes-revision/flashcards/review',
    input,
  );
  return res.data.data;
}

export async function startRevisionSession(input: { courseId: string; lessonId?: string }) {
  const res = await apiClient.post<ApiResponse<RevisionSessionItem>>('/notes-revision/sessions', input);
  return res.data.data;
}

export async function endRevisionSession(sessionId: string, input?: { notes?: string }) {
  const res = await apiClient.patch<ApiResponse<RevisionSessionItem>>(
    `/notes-revision/sessions/${sessionId}/end`,
    input ?? {},
  );
  return res.data.data;
}

export async function createReminder(input: CreateReminderRequest) {
  const res = await apiClient.post<ApiResponse<RevisionReminderItem>>('/notes-revision/reminders', input);
  return res.data.data;
}

export async function dismissReminder(reminderId: string) {
  const res = await apiClient.post<ApiResponse<RevisionReminderItem>>(
    `/notes-revision/reminders/${reminderId}/dismiss`,
  );
  return res.data.data;
}

export async function deleteReminder(reminderId: string) {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/notes-revision/reminders/${reminderId}`);
  return res.data.data;
}
