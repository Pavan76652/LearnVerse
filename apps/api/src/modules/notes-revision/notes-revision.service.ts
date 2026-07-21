import {
  calculateNextReview,
  exportNotesToMarkdown,
  isReminderDue,
  qualityFromKnewAnswer,
} from '@learnverse/notes-revision';
import type {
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
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
import { completeTutor } from '../ai-tutor/ai-tutor.service.js';
import { trackStudyTime } from '../learning-analytics/tracker.service.js';

function mapNote(note: {
  id: string;
  userId: string;
  lessonId: string | null;
  courseId: string | null;
  title: string;
  content: string;
  format: string;
  isPrivate: boolean;
  isPinned: boolean;
  isRevision: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  lesson?: { title: string } | null;
  course?: { title: string } | null;
}): UserNoteItem {
  return {
    id: note.id,
    userId: note.userId,
    lessonId: note.lessonId,
    courseId: note.courseId,
    lessonTitle: note.lesson?.title ?? null,
    courseTitle: note.course?.title ?? null,
    title: note.title,
    content: note.content,
    format: note.format as UserNoteItem['format'],
    isPrivate: note.isPrivate,
    isPinned: note.isPinned,
    isRevision: note.isRevision,
    tags: note.tags,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}

const noteInclude = {
  lesson: { select: { title: true } },
  course: { select: { title: true } },
} as const;

export async function getRevisionHub(userId: string): Promise<RevisionHub> {
  const now = new Date();

  const [
    pinnedNotes,
    recentNotes,
    revisionNotes,
    bookmarks,
    highlights,
    dueSchedules,
    revisionSessions,
    reminders,
    noteCount,
    bookmarkCount,
    highlightCount,
  ] = await Promise.all([
    prisma.userNote.findMany({
      where: { userId, isPinned: true },
      include: noteInclude,
      orderBy: { updatedAt: 'desc' },
      take: 10,
    }),
    prisma.userNote.findMany({
      where: { userId },
      include: noteInclude,
      orderBy: { updatedAt: 'desc' },
      take: 15,
    }),
    prisma.userNote.findMany({
      where: { userId, isRevision: true },
      include: noteInclude,
      orderBy: { updatedAt: 'desc' },
      take: 20,
    }),
    prisma.lessonBookmark.findMany({
      where: { userId },
      include: {
        lesson: { select: { title: true, chapter: { select: { module: { select: { course: { select: { title: true } } } } } } } },
        topic: { select: { title: true } },
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      take: 30,
    }),
    prisma.noteHighlight.findMany({
      where: { userId },
      include: { lesson: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.flashcardSchedule.findMany({
      where: { userId, nextReviewAt: { lte: now } },
      include: {
        flashcard: {
          include: {
            set: {
              include: {
                lesson: { select: { id: true, title: true } },
                course: { select: { title: true } },
              },
            },
          },
        },
      },
      orderBy: { nextReviewAt: 'asc' },
      take: 50,
    }),
    prisma.revisionSession.findMany({
      where: { userId },
      include: {
        course: { select: { title: true } },
        lesson: { select: { title: true } },
      },
      orderBy: { startedAt: 'desc' },
      take: 15,
    }),
    prisma.revisionReminder.findMany({
      where: { userId, enabled: true },
      include: {
        lesson: { select: { title: true } },
        course: { select: { title: true } },
      },
      orderBy: { remindAt: 'asc' },
    }),
    prisma.userNote.count({ where: { userId } }),
    prisma.lessonBookmark.count({ where: { userId } }),
    prisma.noteHighlight.count({ where: { userId } }),
  ]);

  const dueFlashcards: FlashcardDueItem[] = dueSchedules.map((s) => ({
    id: s.id,
    flashcardId: s.flashcardId,
    front: s.flashcard.front,
    back: s.flashcard.back,
    setId: s.flashcard.setId,
    setTitle: s.flashcard.set.title,
    lessonId: s.flashcard.set.lessonId,
    lessonTitle: s.flashcard.set.lesson?.title ?? null,
    courseTitle: s.flashcard.set.course.title,
    nextReviewAt: s.nextReviewAt.toISOString(),
    intervalDays: s.intervalDays,
    repetitions: s.repetitions,
    easeFactor: s.easeFactor,
  }));

  const reminderItems: RevisionReminderItem[] = reminders.map((r) => ({
    id: r.id,
    title: r.title,
    message: r.message,
    period: r.period,
    remindAt: r.remindAt.toISOString(),
    enabled: r.enabled,
    lessonId: r.lessonId,
    courseId: r.courseId,
    lessonTitle: r.lesson?.title ?? null,
    courseTitle: r.course?.title ?? null,
    lastSentAt: r.lastSentAt?.toISOString() ?? null,
    isDue: isReminderDue(r.remindAt, r.period, r.lastSentAt),
  }));

  const sessions: RevisionSessionItem[] = revisionSessions.map((s) => ({
    id: s.id,
    courseId: s.courseId,
    courseTitle: s.course.title,
    lessonId: s.lessonId,
    lessonTitle: s.lesson?.title ?? null,
    startedAt: s.startedAt.toISOString(),
    endedAt: s.endedAt?.toISOString() ?? null,
    durationSeconds: s.durationSeconds,
    notes: s.notes,
  }));

  const bookmarkItems: BookmarkItem[] = bookmarks.map((b) => ({
    id: b.id,
    lessonId: b.lessonId,
    lessonTitle: b.lesson.title,
    courseTitle: b.lesson.chapter.module.course.title,
    topicId: b.topicId,
    topicTitle: b.topic?.title ?? null,
    contentBlockId: b.contentBlockId,
    note: b.note,
    highlightedText: b.highlightedText,
    isPinned: b.isPinned,
    createdAt: b.createdAt.toISOString(),
  }));

  const highlightItems: NoteHighlightItem[] = highlights.map((h) => ({
    id: h.id,
    lessonId: h.lessonId,
    lessonTitle: h.lesson.title,
    noteId: h.noteId,
    bookmarkId: h.bookmarkId,
    selectedText: h.selectedText,
    color: h.color,
    context: h.context,
    createdAt: h.createdAt.toISOString(),
  }));

  const dueReminders = reminderItems.filter((r) => r.isDue);

  return {
    pinnedNotes: pinnedNotes.map(mapNote),
    recentNotes: recentNotes.map(mapNote),
    revisionNotes: revisionNotes.map(mapNote),
    bookmarks: bookmarkItems,
    highlights: highlightItems,
    dueFlashcards,
    dueFlashcardCount: dueFlashcards.length,
    revisionSessions: sessions,
    reminders: reminderItems,
    dueReminders,
    stats: {
      totalNotes: noteCount,
      totalBookmarks: bookmarkCount,
      totalHighlights: highlightCount,
      cardsDueToday: dueFlashcards.length,
      revisionStreak: await countRevisionStreak(userId),
    },
  };
}

async function countRevisionStreak(userId: string): Promise<number> {
  const sessions = await prisma.revisionSession.findMany({
    where: { userId },
    orderBy: { startedAt: 'desc' },
    take: 60,
    select: { startedAt: true },
  });
  if (sessions.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  let checkDate = new Date(today);

  const sessionDays = new Set(sessions.map((s) => s.startedAt.toISOString().slice(0, 10)));

  while (sessionDays.has(checkDate.toISOString().slice(0, 10))) {
    streak += 1;
    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
  }
  return streak;
}

export async function listNotes(
  userId: string,
  filters: { lessonId?: string; isRevision?: boolean; pinnedOnly?: boolean; q?: string },
): Promise<UserNoteItem[]> {
  const notes = await prisma.userNote.findMany({
    where: {
      userId,
      lessonId: filters.lessonId,
      isRevision: filters.isRevision,
      isPinned: filters.pinnedOnly ? true : undefined,
      ...(filters.q
        ? {
            OR: [
              { title: { contains: filters.q, mode: 'insensitive' as const } },
              { content: { contains: filters.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    },
    include: noteInclude,
    orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
    take: 100,
  });
  return notes.map(mapNote);
}

export async function createNote(userId: string, input: CreateUserNoteRequest): Promise<UserNoteItem> {
  const note = await prisma.userNote.create({
    data: {
      userId,
      lessonId: input.lessonId ?? null,
      courseId: input.courseId ?? null,
      title: input.title ?? 'Untitled',
      content: input.content,
      format: input.format ?? 'markdown',
      isPrivate: input.isPrivate ?? true,
      isPinned: input.isPinned ?? false,
      isRevision: input.isRevision ?? false,
      tags: input.tags ?? [],
    },
    include: noteInclude,
  });
  return mapNote(note);
}

export async function updateNote(
  userId: string,
  noteId: string,
  input: UpdateUserNoteRequest,
): Promise<UserNoteItem> {
  const existing = await prisma.userNote.findFirst({ where: { id: noteId, userId } });
  if (!existing) throw new NotFoundError('Note', noteId);

  const note = await prisma.userNote.update({
    where: { id: noteId },
    data: input,
    include: noteInclude,
  });
  return mapNote(note);
}

export async function deleteNote(userId: string, noteId: string): Promise<{ id: string }> {
  const existing = await prisma.userNote.findFirst({ where: { id: noteId, userId } });
  if (!existing) throw new NotFoundError('Note', noteId);
  await prisma.userNote.delete({ where: { id: noteId } });
  return { id: noteId };
}

export async function togglePinNote(userId: string, noteId: string): Promise<UserNoteItem> {
  const existing = await prisma.userNote.findFirst({ where: { id: noteId, userId } });
  if (!existing) throw new NotFoundError('Note', noteId);
  const note = await prisma.userNote.update({
    where: { id: noteId },
    data: { isPinned: !existing.isPinned },
    include: noteInclude,
  });
  return mapNote(note);
}

export async function searchNotes(userId: string, q: string): Promise<UserNoteItem[]> {
  return listNotes(userId, { q });
}

export async function exportNotes(userId: string): Promise<ExportNotesResponse> {
  const notes = await prisma.userNote.findMany({
    where: { userId },
    include: noteInclude,
    orderBy: { updatedAt: 'desc' },
  });
  const { content, filename } = exportNotesToMarkdown(
    notes.map((n) => ({
      title: n.title,
      content: n.content,
      lessonTitle: n.lesson?.title,
      courseTitle: n.course?.title,
      tags: n.tags,
      isRevision: n.isRevision,
      updatedAt: n.updatedAt.toISOString(),
    })),
  );
  return { filename, content, format: 'markdown', noteCount: notes.length };
}

export async function summarizeNote(
  userId: string,
  input: { title?: string; content: string; courseId?: string; lessonId?: string },
): Promise<{ summary: string }> {
  const courseId =
    input.courseId ??
    (
      await prisma.course.findFirst({
        where: { deletedAt: null, status: 'published' },
        orderBy: { createdAt: 'asc' },
        select: { id: true },
      })
    )?.id;

  if (!courseId) throw new NotFoundError('Course', 'notes-summary');

  const result = await completeTutor(userId, {
    courseId,
    lessonId: input.lessonId,
    mode: 'revision_notes',
    message: [
      'Turn these student notes into a concise study summary.',
      'Use Markdown with: a 2-sentence overview, 3-6 key bullet points, and one short recall question.',
      'Preserve technical facts and code identifiers. Do not invent missing information.',
      input.title ? `Title: ${input.title}` : '',
      `Notes:\n${input.content}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    lessonContext: 'The student is summarizing their own private study notes.',
  });

  return { summary: result.assistantMessage.content };
}

export async function createBookmark(userId: string, input: CreateBookmarkRequest): Promise<BookmarkItem> {
  const bookmark = await prisma.lessonBookmark.create({
    data: {
      userId,
      lessonId: input.lessonId,
      topicId: input.topicId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      note: input.note,
      highlightedText: input.highlightedText,
      isPinned: input.isPinned ?? false,
    },
    include: {
      lesson: { select: { title: true, chapter: { select: { module: { select: { course: { select: { title: true } } } } } } } },
      topic: { select: { title: true } },
    },
  });
  return {
    id: bookmark.id,
    lessonId: bookmark.lessonId,
    lessonTitle: bookmark.lesson.title,
    courseTitle: bookmark.lesson.chapter.module.course.title,
    topicId: bookmark.topicId,
    topicTitle: bookmark.topic?.title ?? null,
    contentBlockId: bookmark.contentBlockId,
    note: bookmark.note,
    highlightedText: bookmark.highlightedText,
    isPinned: bookmark.isPinned,
    createdAt: bookmark.createdAt.toISOString(),
  };
}

export async function deleteBookmark(userId: string, bookmarkId: string): Promise<{ id: string }> {
  const existing = await prisma.lessonBookmark.findFirst({ where: { id: bookmarkId, userId } });
  if (!existing) throw new NotFoundError('Bookmark', bookmarkId);
  await prisma.lessonBookmark.delete({ where: { id: bookmarkId } });
  return { id: bookmarkId };
}

export async function togglePinBookmark(userId: string, bookmarkId: string): Promise<BookmarkItem> {
  const existing = await prisma.lessonBookmark.findFirst({
    where: { id: bookmarkId, userId },
    include: {
      lesson: { select: { title: true, chapter: { select: { module: { select: { course: { select: { title: true } } } } } } } },
      topic: { select: { title: true } },
    },
  });
  if (!existing) throw new NotFoundError('Bookmark', bookmarkId);
  const bookmark = await prisma.lessonBookmark.update({
    where: { id: bookmarkId },
    data: { isPinned: !existing.isPinned },
    include: {
      lesson: { select: { title: true, chapter: { select: { module: { select: { course: { select: { title: true } } } } } } } },
      topic: { select: { title: true } },
    },
  });
  return {
    id: bookmark.id,
    lessonId: bookmark.lessonId,
    lessonTitle: bookmark.lesson.title,
    courseTitle: bookmark.lesson.chapter.module.course.title,
    topicId: bookmark.topicId,
    topicTitle: bookmark.topic?.title ?? null,
    contentBlockId: bookmark.contentBlockId,
    note: bookmark.note,
    highlightedText: bookmark.highlightedText,
    isPinned: bookmark.isPinned,
    createdAt: bookmark.createdAt.toISOString(),
  };
}

export async function createHighlight(
  userId: string,
  input: CreateHighlightRequest,
): Promise<NoteHighlightItem> {
  const highlight = await prisma.noteHighlight.create({
    data: {
      userId,
      lessonId: input.lessonId,
      noteId: input.noteId ?? null,
      bookmarkId: input.bookmarkId ?? null,
      selectedText: input.selectedText,
      color: input.color ?? 'yellow',
      context: input.context,
    },
    include: { lesson: { select: { title: true } } },
  });
  return {
    id: highlight.id,
    lessonId: highlight.lessonId,
    lessonTitle: highlight.lesson.title,
    noteId: highlight.noteId,
    bookmarkId: highlight.bookmarkId,
    selectedText: highlight.selectedText,
    color: highlight.color,
    context: highlight.context,
    createdAt: highlight.createdAt.toISOString(),
  };
}

export async function deleteHighlight(userId: string, highlightId: string): Promise<{ id: string }> {
  const existing = await prisma.noteHighlight.findFirst({ where: { id: highlightId, userId } });
  if (!existing) throw new NotFoundError('Highlight', highlightId);
  await prisma.noteHighlight.delete({ where: { id: highlightId } });
  return { id: highlightId };
}

export async function getDueFlashcards(userId: string): Promise<FlashcardDueItem[]> {
  const hub = await getRevisionHub(userId);
  return hub.dueFlashcards;
}

export async function reviewFlashcard(
  userId: string,
  input: { flashcardId: string; knewAnswer: boolean; quality?: number },
): Promise<FlashcardDueItem | null> {
  const flashcard = await prisma.flashcard.findUnique({
    where: { id: input.flashcardId },
    include: { set: { include: { lesson: { select: { title: true } }, course: { select: { title: true } } } } },
  });
  if (!flashcard) throw new NotFoundError('Flashcard', input.flashcardId);

  const quality = qualityFromKnewAnswer(input.knewAnswer, input.quality);

  await prisma.flashcardReview.create({
    data: { userId, flashcardId: input.flashcardId, knewAnswer: input.knewAnswer },
  });

  const existing = await prisma.flashcardSchedule.findUnique({
    where: { userId_flashcardId: { userId, flashcardId: input.flashcardId } },
  });

  const state = existing
    ? { easeFactor: existing.easeFactor, intervalDays: existing.intervalDays, repetitions: existing.repetitions }
    : { easeFactor: 2.5, intervalDays: 1, repetitions: 0 };

  const next = calculateNextReview(state, quality);

  const schedule = await prisma.flashcardSchedule.upsert({
    where: { userId_flashcardId: { userId, flashcardId: input.flashcardId } },
    create: {
      userId,
      flashcardId: input.flashcardId,
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      nextReviewAt: next.nextReviewAt,
      lastReviewedAt: new Date(),
    },
    update: {
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      nextReviewAt: next.nextReviewAt,
      lastReviewedAt: new Date(),
    },
  });

  void import('../gamification/daily-missions.engine.js')
    .then(({ recordDailyMissionProgress }) => recordDailyMissionProgress(userId, 'notes_reviews', 1))
    .catch(() => undefined);

  return {
    id: schedule.id,
    flashcardId: flashcard.id,
    front: flashcard.front,
    back: flashcard.back,
    setId: flashcard.setId,
    setTitle: flashcard.set.title,
    lessonId: flashcard.set.lessonId,
    lessonTitle: flashcard.set.lesson?.title ?? null,
    courseTitle: flashcard.set.course.title,
    nextReviewAt: schedule.nextReviewAt.toISOString(),
    intervalDays: schedule.intervalDays,
    repetitions: schedule.repetitions,
    easeFactor: schedule.easeFactor,
  };
}

export async function startRevisionSession(
  userId: string,
  input: { courseId: string; lessonId?: string },
): Promise<RevisionSessionItem> {
  const session = await prisma.revisionSession.create({
    data: {
      userId,
      courseId: input.courseId,
      lessonId: input.lessonId ?? null,
      startedAt: new Date(),
    },
    include: { course: { select: { title: true } }, lesson: { select: { title: true } } },
  });
  return {
    id: session.id,
    courseId: session.courseId,
    courseTitle: session.course.title,
    lessonId: session.lessonId,
    lessonTitle: session.lesson?.title ?? null,
    startedAt: session.startedAt.toISOString(),
    endedAt: null,
    durationSeconds: 0,
    notes: null,
  };
}

export async function endRevisionSession(
  userId: string,
  sessionId: string,
  input: { notes?: string },
): Promise<RevisionSessionItem> {
  const existing = await prisma.revisionSession.findFirst({
    where: { id: sessionId, userId, endedAt: null },
  });
  if (!existing) throw new NotFoundError('Revision session', sessionId);

  const endedAt = new Date();
  const durationSeconds = Math.floor((endedAt.getTime() - existing.startedAt.getTime()) / 1000);

  const session = await prisma.revisionSession.update({
    where: { id: sessionId },
    data: { endedAt, durationSeconds, notes: input.notes },
    include: { course: { select: { title: true } }, lesson: { select: { title: true } } },
  });

  void trackStudyTime(userId, Math.ceil(durationSeconds / 60)).catch(() => undefined);

  return {
    id: session.id,
    courseId: session.courseId,
    courseTitle: session.course.title,
    lessonId: session.lessonId,
    lessonTitle: session.lesson?.title ?? null,
    startedAt: session.startedAt.toISOString(),
    endedAt: session.endedAt?.toISOString() ?? null,
    durationSeconds: session.durationSeconds,
    notes: session.notes,
  };
}

export async function createReminder(
  userId: string,
  input: CreateReminderRequest,
): Promise<RevisionReminderItem> {
  const reminder = await prisma.revisionReminder.create({
    data: {
      userId,
      title: input.title,
      message: input.message,
      period: input.period,
      remindAt: new Date(input.remindAt),
      lessonId: input.lessonId ?? null,
      courseId: input.courseId ?? null,
    },
    include: { lesson: { select: { title: true } }, course: { select: { title: true } } },
  });
  return {
    id: reminder.id,
    title: reminder.title,
    message: reminder.message,
    period: reminder.period,
    remindAt: reminder.remindAt.toISOString(),
    enabled: reminder.enabled,
    lessonId: reminder.lessonId,
    courseId: reminder.courseId,
    lessonTitle: reminder.lesson?.title ?? null,
    courseTitle: reminder.course?.title ?? null,
    lastSentAt: null,
    isDue: isReminderDue(reminder.remindAt, reminder.period, null),
  };
}

export async function dismissReminder(userId: string, reminderId: string): Promise<RevisionReminderItem> {
  const existing = await prisma.revisionReminder.findFirst({ where: { id: reminderId, userId } });
  if (!existing) throw new NotFoundError('Reminder', reminderId);

  const reminder = await prisma.revisionReminder.update({
    where: { id: reminderId },
    data: { lastSentAt: new Date() },
    include: { lesson: { select: { title: true } }, course: { select: { title: true } } },
  });

  return {
    id: reminder.id,
    title: reminder.title,
    message: reminder.message,
    period: reminder.period,
    remindAt: reminder.remindAt.toISOString(),
    enabled: reminder.enabled,
    lessonId: reminder.lessonId,
    courseId: reminder.courseId,
    lessonTitle: reminder.lesson?.title ?? null,
    courseTitle: reminder.course?.title ?? null,
    lastSentAt: reminder.lastSentAt?.toISOString() ?? null,
    isDue: false,
  };
}

export async function deleteReminder(userId: string, reminderId: string): Promise<{ id: string }> {
  const existing = await prisma.revisionReminder.findFirst({ where: { id: reminderId, userId } });
  if (!existing) throw new NotFoundError('Reminder', reminderId);
  await prisma.revisionReminder.delete({ where: { id: reminderId } });
  return { id: reminderId };
}

export async function migrateLessonNoteToUserNote(
  userId: string,
  lessonId: string,
  content: string,
  isRevision: boolean,
): Promise<void> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { chapter: { select: { module: { select: { courseId: true } } } } },
  });
  if (!lesson) return;

  const existing = await prisma.userNote.findFirst({
    where: { userId, lessonId, isRevision },
  });

  if (existing) {
    await prisma.userNote.update({
      where: { id: existing.id },
      data: { content },
    });
  } else {
    await prisma.userNote.create({
      data: {
        userId,
        lessonId,
        courseId: lesson.chapter.module.courseId,
        title: isRevision ? 'Revision Notes' : 'Lesson Notes',
        content,
        isRevision,
        isPrivate: true,
      },
    });
  }
}
