import type { Prisma } from '@prisma/client';
import { LESSON_BLOCK_KEY_ORDER } from '@learnverse/types';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
import { executeCode as aiExecuteCode, traceCode as aiTraceCode } from '../../lib/ai-service-client.js';
import { completeTutor as runTutorComplete } from '../ai-tutor/ai-tutor.service.js';

export async function createTutorSession(
  userId: string,
  input: {
    courseId: string;
    lessonId?: string;
    contentBlockId?: string;
    title?: string;
  },
) {
  const course = await prisma.course.findFirst({
    where: { id: input.courseId, deletedAt: null },
    select: { id: true },
  });
  if (!course) throw new NotFoundError('Course', input.courseId);

  return prisma.aiTutorSession.create({
    data: {
      userId,
      courseId: input.courseId,
      lessonId: input.lessonId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      title: input.title ?? null,
    },
  });
}

export async function listTutorSessions(userId: string, lessonId?: string) {
  return prisma.aiTutorSession.findMany({
    where: {
      userId,
      ...(lessonId ? { lessonId } : {}),
    },
    orderBy: { updatedAt: 'desc' },
    take: 20,
  });
}

export async function sendTutorMessage(
  userId: string,
  input: {
    sessionId?: string;
    courseId: string;
    lessonId?: string;
    contentBlockId?: string;
    message: string;
    lessonContext?: string;
  },
) {
  const result = await runTutorComplete(userId, {
    sessionId: input.sessionId,
    courseId: input.courseId,
    lessonId: input.lessonId,
    contentBlockId: input.contentBlockId,
    message: input.message,
    lessonContext: input.lessonContext,
    mode: 'chat',
  });

  return {
    sessionId: result.sessionId,
    userMessage: result.userMessage,
    assistantMessage: result.assistantMessage,
  };
}

export async function executeLessonCode(
  userId: string,
  input: {
    lessonId?: string;
    contentBlockId?: string;
    language: 'python' | 'javascript';
    sourceCode: string;
  },
) {
  const started = Date.now();
  const result = await aiExecuteCode({
    language: input.language,
    sourceCode: input.sourceCode,
    timeoutMs: 5000,
  });

  const attempt = await prisma.codeExecutionAttempt.create({
    data: {
      userId,
      lessonId: input.lessonId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      language: input.language,
      sourceCode: input.sourceCode,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      durationMs: result.durationMs ?? Date.now() - started,
    },
  });

  return {
    attemptId: attempt.id,
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    durationMs: attempt.durationMs,
  };
}

export async function traceLessonCode(
  _userId: string,
  input: {
    lessonId?: string;
    contentBlockId?: string;
    sourceCode: string;
    maxSteps?: number;
    timeoutMs?: number;
  },
) {
  const result = await aiTraceCode({
    sourceCode: input.sourceCode,
    maxSteps: input.maxSteps,
    timeoutMs: input.timeoutMs ?? 12000,
  });

  return result;
}

export async function autoSaveLessonDraft(
  userId: string,
  lessonId: string,
  input: { blockId?: string; draftJson: unknown },
) {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);

  if (input.blockId) {
    return prisma.lessonBlockDraft.upsert({
      where: {
        userId_lessonId_blockId: {
          userId,
          lessonId,
          blockId: input.blockId,
        },
      },
      update: { draftJson: input.draftJson as Prisma.InputJsonValue },
      create: {
        userId,
        lessonId,
        blockId: input.blockId,
        draftJson: input.draftJson as Prisma.InputJsonValue,
      },
    });
  }

  const existing = await prisma.lessonBlockDraft.findFirst({
    where: { userId, lessonId, blockId: null },
  });

  if (existing) {
    return prisma.lessonBlockDraft.update({
      where: { id: existing.id },
      data: { draftJson: input.draftJson as Prisma.InputJsonValue },
    });
  }

  return prisma.lessonBlockDraft.create({
    data: {
      userId,
      lessonId,
      blockId: null,
      draftJson: input.draftJson as Prisma.InputJsonValue,
    },
  });
}

import { reviewFlashcard } from '../notes-revision/notes-revision.service.js';

export async function recordFlashcardReview(
  userId: string,
  input: { flashcardId: string; knewAnswer: boolean; quality?: number },
) {
  return reviewFlashcard(userId, input);
}

export function buildEngineSections(
  blocks: Array<{
    id: string;
    topicId: string;
    blockKey: string | null;
    type: string;
    title: string | null;
    content: string | null;
    contentJson: unknown;
    assetUrl: string | null;
    metadata: unknown;
    sortOrder: number;
  }>,
) {
  const grouped = new Map<string, typeof blocks>();

  for (const block of blocks) {
    const key = block.blockKey ?? 'Introduction';
    const list = grouped.get(key) ?? [];
    list.push(block);
    grouped.set(key, list);
  }

  return LESSON_BLOCK_KEY_ORDER.filter((key) => grouped.has(key)).map((blockKey) => ({
    blockKey,
    blocks: (grouped.get(blockKey) ?? []).sort((a, b) => a.sortOrder - b.sortOrder),
  }));
}
