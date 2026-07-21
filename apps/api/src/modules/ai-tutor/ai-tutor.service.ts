import type { ExplanationLevel, Prisma, TutorMode } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
import { tutorComplete as aiTutorComplete } from '../../lib/ai-service-client.js';
import {
  assertTokenBudget,
  getDailyTokenUsage,
  getUsageSummary,
  recordTokenUsage,
} from './ai-tutor-budget.service.js';

type TutorContextInput = {
  lessonTitle?: string;
  lessonSummary?: string;
  blockContent?: string;
  code?: string;
  language?: string;
  quizQuestion?: string;
  quizOptions?: string[];
  projectBrief?: string;
  topic?: string;
  goals?: string[];
  completedLessons?: string[];
  interests?: string[];
};

function mapMessage(message: {
  id: string;
  sessionId: string;
  role: string;
  mode: TutorMode | null;
  content: string;
  metadata: unknown;
  promptTokens: number;
  completionTokens: number;
  createdAt: Date;
}) {
  return {
    id: message.id,
    sessionId: message.sessionId,
    role: message.role,
    mode: message.mode,
    content: message.content,
    metadata: message.metadata,
    promptTokens: message.promptTokens,
    completionTokens: message.completionTokens,
    createdAt: message.createdAt,
  };
}

function mapSession(session: {
  id: string;
  courseId: string;
  lessonId: string | null;
  contentBlockId: string | null;
  title: string | null;
  mode: TutorMode;
  explanationLevel: ExplanationLevel;
  contextJson: unknown;
  totalTokens: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: session.id,
    courseId: session.courseId,
    lessonId: session.lessonId,
    contentBlockId: session.contentBlockId,
    title: session.title,
    mode: session.mode,
    explanationLevel: session.explanationLevel,
    contextJson: session.contextJson,
    totalTokens: session.totalTokens,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

async function assertCourse(courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { id: true },
  });
  if (!course) throw new NotFoundError('Course', courseId);
}

export async function createAiTutorSession(
  userId: string,
  input: {
    courseId: string;
    lessonId?: string;
    contentBlockId?: string;
    title?: string;
    mode?: TutorMode;
    explanationLevel?: ExplanationLevel;
    context?: TutorContextInput;
  },
) {
  await assertCourse(input.courseId);

  const session = await prisma.aiTutorSession.create({
    data: {
      userId,
      courseId: input.courseId,
      lessonId: input.lessonId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      title: input.title ?? null,
      mode: input.mode ?? 'chat',
      explanationLevel: input.explanationLevel ?? 'intermediate',
      contextJson: (input.context ?? null) as Prisma.InputJsonValue | undefined,
    },
  });

  return mapSession(session);
}

export async function listAiTutorSessions(
  userId: string,
  filters: { lessonId?: string; contentBlockId?: string },
) {
  const sessions = await prisma.aiTutorSession.findMany({
    where: {
      userId,
      ...(filters.lessonId ? { lessonId: filters.lessonId } : {}),
      ...(filters.contentBlockId ? { contentBlockId: filters.contentBlockId } : {}),
    },
    orderBy: { updatedAt: 'desc' },
    take: 30,
  });

  return sessions.map(mapSession);
}

export async function getAiTutorSession(userId: string, sessionId: string) {
  const session = await prisma.aiTutorSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!session) throw new NotFoundError('AiTutorSession', sessionId);

  const { messages, ...summary } = session;
  return {
    ...mapSession(summary),
    messages: messages.map(mapMessage),
  };
}

export async function updateAiTutorSession(
  userId: string,
  sessionId: string,
  input: {
    title?: string;
    mode?: TutorMode;
    explanationLevel?: ExplanationLevel;
    context?: TutorContextInput;
  },
) {
  const existing = await prisma.aiTutorSession.findFirst({
    where: { id: sessionId, userId },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError('AiTutorSession', sessionId);

  const session = await prisma.aiTutorSession.update({
    where: { id: sessionId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.mode !== undefined ? { mode: input.mode } : {}),
      ...(input.explanationLevel !== undefined ? { explanationLevel: input.explanationLevel } : {}),
      ...(input.context !== undefined
        ? { contextJson: input.context as Prisma.InputJsonValue }
        : {}),
    },
  });

  return mapSession(session);
}

export async function completeTutor(
  userId: string,
  input: {
    sessionId?: string;
    courseId: string;
    lessonId?: string;
    contentBlockId?: string;
    message: string;
    mode?: TutorMode;
    explanationLevel?: ExplanationLevel;
    context?: TutorContextInput;
    lessonContext?: string;
  },
) {
  await assertCourse(input.courseId);
  await assertTokenBudget(userId);

  let sessionId = input.sessionId;
  let sessionMode: TutorMode = input.mode ?? 'chat';
  let explanationLevel: ExplanationLevel = input.explanationLevel ?? 'intermediate';
  let contextJson: TutorContextInput | null = input.context ?? null;

  if (!sessionId) {
    const session = await prisma.aiTutorSession.create({
      data: {
        userId,
        courseId: input.courseId,
        lessonId: input.lessonId ?? null,
        contentBlockId: input.contentBlockId ?? null,
        mode: sessionMode,
        explanationLevel,
        contextJson: (contextJson ?? null) as Prisma.InputJsonValue | undefined,
      },
    });
    sessionId = session.id;
  } else {
    const existing = await prisma.aiTutorSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!existing) throw new NotFoundError('AiTutorSession', sessionId);

    sessionMode = input.mode ?? existing.mode;
    explanationLevel = input.explanationLevel ?? existing.explanationLevel;
    contextJson =
      input.context ??
      (existing.contextJson as TutorContextInput | null) ??
      null;

    if (input.mode || input.explanationLevel || input.context) {
      await prisma.aiTutorSession.update({
        where: { id: sessionId },
        data: {
          ...(input.mode ? { mode: input.mode } : {}),
          ...(input.explanationLevel ? { explanationLevel: input.explanationLevel } : {}),
          ...(input.context ? { contextJson: input.context as Prisma.InputJsonValue } : {}),
        },
      });
    }
  }

  const history = await prisma.aiTutorMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
    take: 20,
    select: { role: true, content: true },
  });

  const userMessage = await prisma.aiTutorMessage.create({
    data: {
      sessionId,
      role: 'user',
      mode: sessionMode,
      content: input.message,
    },
  });

  let aiResult;
  try {
    aiResult = await aiTutorComplete({
      message: input.message,
      mode: sessionMode,
      explanationLevel,
      lessonContext: input.lessonContext,
      context: contextJson ?? undefined,
      history: history.map((item) => ({
        role: item.role as 'user' | 'assistant' | 'system',
        content: item.content,
      })),
    });
  } catch (error) {
    await prisma.aiTutorMessage.delete({ where: { id: userMessage.id } });
    throw error;
  }

  const assistantMessage = await prisma.aiTutorMessage.create({
    data: {
      sessionId,
      role: 'assistant',
      mode: sessionMode,
      content: aiResult.reply,
      metadata: {
        structured: aiResult.structured ?? null,
        usage: aiResult.usage,
      } as unknown as Prisma.InputJsonValue,
      promptTokens: aiResult.usage.promptTokens,
      completionTokens: aiResult.usage.completionTokens,
    },
  });

  await prisma.aiTokenUsage.create({
    data: {
      userId,
      sessionId,
      messageId: assistantMessage.id,
      provider: aiResult.usage.provider,
      model: aiResult.usage.model,
      mode: sessionMode,
      promptTokens: aiResult.usage.promptTokens,
      completionTokens: aiResult.usage.completionTokens,
      totalTokens: aiResult.usage.totalTokens,
    },
  });

  await recordTokenUsage(userId, aiResult.usage.totalTokens);

  await prisma.aiTutorSession.update({
    where: { id: sessionId },
    data: {
      totalTokens: { increment: aiResult.usage.totalTokens },
      updatedAt: new Date(),
    },
  });

  return {
    sessionId,
    userMessage: mapMessage(userMessage),
    assistantMessage: mapMessage(assistantMessage),
    usage: aiResult.usage,
    structured: aiResult.structured ?? null,
  };
}

export async function getAiTutorUsage(userId: string) {
  const used = await getDailyTokenUsage(userId);
  return getUsageSummary(used);
}
