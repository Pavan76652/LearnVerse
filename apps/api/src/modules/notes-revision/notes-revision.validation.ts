import { z } from 'zod';

export const createNoteSchema = z.object({
  lessonId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  title: z.string().max(255).optional(),
  content: z.string().max(100000),
  format: z.enum(['markdown', 'rich_text']).optional(),
  isPrivate: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  isRevision: z.boolean().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export const updateNoteSchema = createNoteSchema.partial().omit({ lessonId: true, courseId: true });

export const noteIdParamSchema = z.object({ noteId: z.string().uuid() });

export const summarizeNoteSchema = z.object({
  title: z.string().max(255).optional(),
  content: z.string().min(1).max(50000),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
});

export const searchNotesSchema = z.object({
  q: z.string().min(1).max(200),
  lessonId: z.string().uuid().optional(),
  isRevision: z.coerce.boolean().optional(),
  pinnedOnly: z.coerce.boolean().optional(),
});

export const listNotesSchema = z.object({
  lessonId: z.string().uuid().optional(),
  isRevision: z.coerce.boolean().optional(),
  pinnedOnly: z.coerce.boolean().optional(),
});

export const createBookmarkSchema = z.object({
  lessonId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  note: z.string().max(2000).optional(),
  highlightedText: z.string().max(5000).optional(),
  isPinned: z.boolean().optional(),
});

export const bookmarkIdParamSchema = z.object({ bookmarkId: z.string().uuid() });

export const createHighlightSchema = z.object({
  lessonId: z.string().uuid(),
  noteId: z.string().uuid().optional(),
  bookmarkId: z.string().uuid().optional(),
  selectedText: z.string().min(1).max(5000),
  color: z.string().max(32).optional(),
  context: z.string().max(5000).optional(),
});

export const highlightIdParamSchema = z.object({ highlightId: z.string().uuid() });

export const reviewFlashcardSchema = z.object({
  flashcardId: z.string().uuid(),
  knewAnswer: z.boolean(),
  quality: z.number().min(0).max(5).optional(),
});

export const startSessionSchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
});

export const endSessionSchema = z.object({
  notes: z.string().max(10000).optional(),
});

export const sessionIdParamSchema = z.object({ sessionId: z.string().uuid() });

export const createReminderSchema = z.object({
  title: z.string().min(1).max(255),
  message: z.string().max(2000).optional(),
  period: z.enum(['daily', 'weekly', 'monthly']),
  remindAt: z.string().datetime(),
  lessonId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
});

export const reminderIdParamSchema = z.object({ reminderId: z.string().uuid() });
