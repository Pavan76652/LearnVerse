import {
  buildConversationCreatePlan,
  clampHistoryLimit,
  createMentorOrchestrator,
  decodeConversationCursor,
  decodeHistoryCursor,
  deriveConversationTitle,
  encodeConversationCursor,
  encodeHistoryCursor,
  mergeMentorContext,
} from '@learnverse/ai-mentor-engine';
import type {
  CreateMentorConversationRequest,
  ListMentorConversationsQuery,
  MentorContext,
  MentorConversationDetail,
  MentorConversationListResult,
  MentorConversationSummary,
  MentorHistoryPage,
  MentorHistoryQuery,
  MentorIntent,
  MentorMessageItem,
  MentorMessageMetadata,
  MentorSuggestionsRequest,
  MentorSuggestionsResponse,
  SendMentorMessageRequest,
  SendMentorMessageResponse,
  UpdateMentorConversationRequest,
} from '@learnverse/types';
import type {
  MentorConversationStatus,
  MentorIntent as PrismaMentorIntent,
  MentorMessageRole,
  MentorSurface,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';

const orchestrator = createMentorOrchestrator();

function asContext(value: unknown): MentorContext | null {
  if (!value || typeof value !== 'object') return null;
  return value as MentorContext;
}

function asMetadata(value: unknown): MentorMessageMetadata | null {
  if (!value || typeof value !== 'object') return null;
  return value as MentorMessageMetadata;
}

function mapMessage(message: {
  id: string;
  conversationId: string;
  role: MentorMessageRole;
  intent: PrismaMentorIntent | null;
  content: string;
  metadata: unknown;
  promptTokens: number;
  completionTokens: number;
  createdAt: Date;
}): MentorMessageItem {
  return {
    id: message.id,
    conversationId: message.conversationId,
    role: message.role,
    intent: message.intent,
    content: message.content,
    metadata: asMetadata(message.metadata),
    promptTokens: message.promptTokens,
    completionTokens: message.completionTokens,
    createdAt: message.createdAt.toISOString(),
  };
}

function mapConversationSummary(row: {
  id: string;
  title: string | null;
  status: MentorConversationStatus;
  surface: MentorSurface;
  activeIntent: PrismaMentorIntent | null;
  courseId: string | null;
  lessonId: string | null;
  messageCount: number;
  lastMessageAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): MentorConversationSummary {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    surface: row.surface,
    activeIntent: row.activeIntent,
    courseId: row.courseId,
    lessonId: row.lessonId,
    messageCount: row.messageCount,
    lastMessageAt: row.lastMessageAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function getOwnedConversation(userId: string, conversationId: string) {
  const conversation = await prisma.aiMentorConversation.findFirst({
    where: { id: conversationId, userId },
  });
  if (!conversation) throw new NotFoundError('MentorConversation', conversationId);
  return conversation;
}

export function getMentorCapabilities() {
  return orchestrator.getCapabilities();
}

export async function createMentorConversation(
  userId: string,
  input: CreateMentorConversationRequest,
): Promise<MentorConversationSummary> {
  const plan = buildConversationCreatePlan({
    userId,
    title: input.title,
    surface: input.surface,
    intent: input.intent,
    courseId: input.courseId,
    lessonId: input.lessonId,
    context: input.context,
  });

  const row = await prisma.aiMentorConversation.create({
    data: {
      userId,
      title: plan.title,
      status: plan.status,
      surface: plan.surface,
      activeIntent: plan.activeIntent,
      courseId: plan.courseId,
      lessonId: plan.lessonId,
      contextJson: (plan.context ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });

  return mapConversationSummary(row);
}

export async function listMentorConversations(
  userId: string,
  query: ListMentorConversationsQuery,
): Promise<MentorConversationListResult> {
  const limit = clampHistoryLimit(query.limit);
  const cursor = query.cursor ? decodeConversationCursor(query.cursor) : null;

  const rows = await prisma.aiMentorConversation.findMany({
    where: {
      userId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.surface ? { surface: query.surface } : {}),
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.lessonId ? { lessonId: query.lessonId } : {}),
      ...(cursor
        ? {
            OR: [
              { updatedAt: { lt: new Date(cursor.updatedAt) } },
              { updatedAt: new Date(cursor.updatedAt), id: { lt: cursor.id } },
            ],
          }
        : {}),
    },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
  });

  const page = rows.slice(0, limit);
  const next = rows.length > limit ? page[page.length - 1] : null;

  return {
    items: page.map(mapConversationSummary),
    nextCursor: next
      ? encodeConversationCursor(next.updatedAt.toISOString(), next.id)
      : null,
  };
}

export async function getMentorConversation(
  userId: string,
  conversationId: string,
): Promise<MentorConversationDetail> {
  const conversation = await getOwnedConversation(userId, conversationId);
  const messages = await prisma.aiMentorMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    take: 200,
  });

  return {
    ...mapConversationSummary(conversation),
    context: asContext(conversation.contextJson),
    messages: messages.map(mapMessage),
  };
}

export async function updateMentorConversation(
  userId: string,
  conversationId: string,
  input: UpdateMentorConversationRequest,
): Promise<MentorConversationSummary> {
  const existing = await getOwnedConversation(userId, conversationId);
  const nextContext =
    input.context !== undefined
      ? mergeMentorContext(asContext(existing.contextJson), input.context)
      : undefined;

  const row = await prisma.aiMentorConversation.update({
    where: { id: conversationId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.activeIntent !== undefined ? { activeIntent: input.activeIntent } : {}),
      ...(nextContext !== undefined
        ? { contextJson: nextContext as Prisma.InputJsonValue }
        : {}),
    },
  });

  return mapConversationSummary(row);
}

export async function getMentorHistory(
  userId: string,
  conversationId: string,
  query: MentorHistoryQuery,
): Promise<MentorHistoryPage> {
  await getOwnedConversation(userId, conversationId);
  const limit = clampHistoryLimit(query.limit);
  const direction = query.direction ?? 'older';
  const cursor = query.cursor ? decodeHistoryCursor(query.cursor) : null;

  const rows = await prisma.aiMentorMessage.findMany({
    where: {
      conversationId,
      ...(cursor
        ? direction === 'older'
          ? {
              OR: [
                { createdAt: { lt: new Date(cursor.createdAt) } },
                { createdAt: new Date(cursor.createdAt), id: { lt: cursor.id } },
              ],
            }
          : {
              OR: [
                { createdAt: { gt: new Date(cursor.createdAt) } },
                { createdAt: new Date(cursor.createdAt), id: { gt: cursor.id } },
              ],
            }
        : {}),
    },
    orderBy:
      direction === 'older'
        ? [{ createdAt: 'desc' }, { id: 'desc' }]
        : [{ createdAt: 'asc' }, { id: 'asc' }],
    take: limit + 1,
  });

  const page = rows.slice(0, limit);
  const hasMore = rows.length > limit;
  const chronological =
    direction === 'older' ? [...page].reverse().map(mapMessage) : page.map(mapMessage);
  const edge = direction === 'older' ? page[page.length - 1] : page[page.length - 1];

  return {
    messages: chronological,
    nextCursor:
      hasMore && edge
        ? encodeHistoryCursor(edge.createdAt.toISOString(), edge.id)
        : null,
    hasMore,
  };
}

export function getMentorSuggestions(
  input: MentorSuggestionsRequest,
): MentorSuggestionsResponse {
  return {
    suggestions: orchestrator.suggest({
      surface: input.surface ?? input.context?.surface,
      context: mergeMentorContext(
        {
          surface: input.surface,
          courseId: input.courseId,
          lessonId: input.lessonId,
        },
        input.context,
      ),
    }),
  };
}

export async function sendMentorMessage(
  userId: string,
  conversationId: string,
  input: SendMentorMessageRequest,
): Promise<SendMentorMessageResponse> {
  const conversation = await getOwnedConversation(userId, conversationId);

  const mergedContext = mergeMentorContext(asContext(conversation.contextJson), input.context);
  const recent = await prisma.aiMentorMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'desc' },
    take: 40,
  });
  const history = [...recent].reverse().map(mapMessage);

  const turn = await orchestrator.completeTurn({
    conversationId,
    userId,
    userMessage: input.content,
    intent: input.intent ?? (conversation.activeIntent as MentorIntent | null),
    surface: conversation.surface,
    context: mergedContext,
    history,
  });

  const title =
    conversation.title ??
    deriveConversationTitle({
      intent: turn.intent,
      context: turn.context,
      firstMessage: input.content,
    });

  const result = await prisma.$transaction(async (tx) => {
    const userMessage = await tx.aiMentorMessage.create({
      data: {
        conversationId,
        role: 'user',
        intent: turn.intent,
        content: input.content,
        metadata: { intent: turn.intent } as Prisma.InputJsonValue,
      },
    });

    const assistantMessage = await tx.aiMentorMessage.create({
      data: {
        conversationId,
        role: 'assistant',
        intent: turn.intent,
        content: turn.result.content,
        promptTokens: turn.result.metadata.promptTokens,
        completionTokens: turn.result.metadata.completionTokens,
        metadata: {
          intent: turn.intent,
          suggestionIds: turn.result.suggestions.map((s) => s.id),
          provider: turn.result.metadata.provider,
          model: turn.result.metadata.model,
          latencyMs: turn.result.metadata.latencyMs,
          stub: turn.result.metadata.stub,
        } as Prisma.InputJsonValue,
      },
    });

    const updated = await tx.aiMentorConversation.update({
      where: { id: conversationId },
      data: {
        title,
        activeIntent: turn.intent,
        contextJson: (turn.context ?? undefined) as Prisma.InputJsonValue | undefined,
        messageCount: { increment: 2 },
        lastMessageAt: assistantMessage.createdAt,
      },
    });

    return { userMessage, assistantMessage, updated };
  });

  return {
    conversation: mapConversationSummary(result.updated),
    userMessage: mapMessage(result.userMessage),
    assistantMessage: mapMessage(result.assistantMessage),
    suggestions: turn.result.suggestions,
  };
}
