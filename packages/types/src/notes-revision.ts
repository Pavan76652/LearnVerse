export type NoteFormat = 'markdown' | 'rich_text';
export type RevisionPeriod = 'daily' | 'weekly' | 'monthly';

export interface UserNoteItem {
  id: string;
  userId: string;
  lessonId: string | null;
  courseId: string | null;
  lessonTitle?: string | null;
  courseTitle?: string | null;
  title: string;
  content: string;
  format: NoteFormat;
  isPrivate: boolean;
  isPinned: boolean;
  isRevision: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NoteHighlightItem {
  id: string;
  lessonId: string;
  lessonTitle?: string;
  noteId: string | null;
  bookmarkId: string | null;
  selectedText: string;
  color: string;
  context: string | null;
  createdAt: string;
}

export interface BookmarkItem {
  id: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
  topicId: string | null;
  topicTitle?: string | null;
  contentBlockId: string | null;
  note: string | null;
  highlightedText: string | null;
  isPinned: boolean;
  createdAt: string;
}

export interface FlashcardDueItem {
  id: string;
  flashcardId: string;
  front: string;
  back: string;
  setId: string;
  setTitle: string;
  lessonId: string | null;
  lessonTitle?: string | null;
  courseTitle?: string | null;
  nextReviewAt: string;
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
}

export interface RevisionReminderItem {
  id: string;
  title: string;
  message: string | null;
  period: RevisionPeriod;
  remindAt: string;
  enabled: boolean;
  lessonId: string | null;
  courseId: string | null;
  lessonTitle?: string | null;
  courseTitle?: string | null;
  lastSentAt: string | null;
  isDue: boolean;
}

export interface RevisionSessionItem {
  id: string;
  courseId: string;
  courseTitle?: string;
  lessonId: string | null;
  lessonTitle?: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  notes: string | null;
}

export interface RevisionHub {
  pinnedNotes: UserNoteItem[];
  recentNotes: UserNoteItem[];
  revisionNotes: UserNoteItem[];
  bookmarks: BookmarkItem[];
  highlights: NoteHighlightItem[];
  dueFlashcards: FlashcardDueItem[];
  dueFlashcardCount: number;
  revisionSessions: RevisionSessionItem[];
  reminders: RevisionReminderItem[];
  dueReminders: RevisionReminderItem[];
  stats: {
    totalNotes: number;
    totalBookmarks: number;
    totalHighlights: number;
    cardsDueToday: number;
    revisionStreak: number;
  };
}

export interface CreateUserNoteRequest {
  lessonId?: string;
  courseId?: string;
  title?: string;
  content: string;
  format?: NoteFormat;
  isPrivate?: boolean;
  isPinned?: boolean;
  isRevision?: boolean;
  tags?: string[];
}

export interface UpdateUserNoteRequest {
  title?: string;
  content?: string;
  format?: NoteFormat;
  isPrivate?: boolean;
  isPinned?: boolean;
  isRevision?: boolean;
  tags?: string[];
}

export interface CreateBookmarkRequest {
  lessonId: string;
  topicId?: string;
  contentBlockId?: string;
  note?: string;
  highlightedText?: string;
  isPinned?: boolean;
}

export interface CreateHighlightRequest {
  lessonId: string;
  noteId?: string;
  bookmarkId?: string;
  selectedText: string;
  color?: string;
  context?: string;
}

export interface CreateReminderRequest {
  title: string;
  message?: string;
  period: RevisionPeriod;
  remindAt: string;
  lessonId?: string;
  courseId?: string;
}

export interface NotesRevisionFlashcardReviewRequest {
  flashcardId: string;
  knewAnswer: boolean;
  quality?: number;
}

export interface StartRevisionSessionRequest {
  courseId: string;
  lessonId?: string;
}

export interface EndRevisionSessionRequest {
  notes?: string;
}

export interface SearchNotesRequest {
  q: string;
  lessonId?: string;
  isRevision?: boolean;
  pinnedOnly?: boolean;
}

export interface ExportNotesResponse {
  filename: string;
  content: string;
  format: 'markdown';
  noteCount: number;
}
