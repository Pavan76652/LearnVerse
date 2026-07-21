import type {
  MentorContext,
  MentorConversationStatus,
  MentorIntent,
  MentorMessageItem,
  MentorMessageRole,
  MentorSurface,
} from '@learnverse/types';
import {
  DEFAULT_HISTORY_PAGE_SIZE,
  DEFAULT_PROMPT_WINDOW_SIZE,
  DEFAULT_RETENTION_MESSAGE_CAP,
  MAX_HISTORY_PAGE_SIZE,
} from './config.js';
import { resolveMentorIntent } from './intents.js';

export interface MentorConversationState {
  id: string;
  userId: string;
  title: string | null;
  status: MentorConversationStatus;
  surface: MentorSurface;
  activeIntent: MentorIntent | null;
  courseId: string | null;
  lessonId: string | null;
  context: MentorContext | null;
  messageCount: number;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MentorTurnDraft {
  role: MentorMessageRole;
  content: string;
  intent: MentorIntent | null;
  metadata?: Record<string, unknown> | null;
  promptTokens?: number;
  completionTokens?: number;
}

export function mergeMentorContext(
  existing: MentorContext | null | undefined,
  patch: MentorContext | null | undefined,
): MentorContext | null {
  if (!existing && !patch) return null;
  return { ...(existing ?? {}), ...(patch ?? {}) };
}

export function deriveConversationTitle(input: {
  title?: string | null;
  intent?: MentorIntent | null;
  context?: MentorContext | null;
  firstMessage?: string | null;
}): string {
  if (input.title?.trim()) return input.title.trim().slice(0, 120);

  const topic =
    input.context?.concept ??
    input.context?.topic ??
    input.context?.lessonTitle ??
    input.context?.courseTitle;
  if (topic) return `Mentor · ${topic}`.slice(0, 120);

  if (input.firstMessage?.trim()) {
    const text = input.firstMessage.trim().replace(/\s+/g, ' ');
    return (text.length > 60 ? `${text.slice(0, 57)}…` : text).slice(0, 120);
  }

  const intent = input.intent ?? 'answer_question';
  return `Mentor · ${intent.replace(/_/g, ' ')}`;
}

export function buildConversationCreatePlan(input: {
  userId: string;
  title?: string;
  surface?: MentorSurface;
  intent?: MentorIntent;
  courseId?: string;
  lessonId?: string;
  context?: MentorContext;
}): {
  title: string | null;
  status: MentorConversationStatus;
  surface: MentorSurface;
  activeIntent: MentorIntent;
  courseId: string | null;
  lessonId: string | null;
  context: MentorContext | null;
} {
  const surface = input.surface ?? input.context?.surface ?? 'global';
  const context = mergeMentorContext(
    { surface, courseId: input.courseId, lessonId: input.lessonId },
    input.context,
  );
  const activeIntent = resolveMentorIntent({
    intent: input.intent,
    surface,
    context,
  });

  return {
    title: input.title?.trim() ? input.title.trim().slice(0, 120) : null,
    status: 'active',
    surface,
    activeIntent,
    courseId: input.courseId ?? context?.courseId ?? null,
    lessonId: input.lessonId ?? context?.lessonId ?? null,
    context,
  };
}

/**
 * Selects the trailing window of messages for a future provider prompt.
 * Pure helper — persistence layers call this before `provider.complete`.
 */
export function selectPromptWindow(
  messages: MentorMessageItem[],
  windowSize: number = DEFAULT_PROMPT_WINDOW_SIZE,
): MentorMessageItem[] {
  const size = Math.max(1, windowSize);
  if (messages.length <= size) return messages;
  return messages.slice(messages.length - size);
}

export function clampHistoryLimit(limit?: number): number {
  if (limit == null || Number.isNaN(limit)) return DEFAULT_HISTORY_PAGE_SIZE;
  return Math.min(Math.max(Math.floor(limit), 1), MAX_HISTORY_PAGE_SIZE);
}

export function shouldTrimConversation(messageCount: number): boolean {
  return messageCount > DEFAULT_RETENTION_MESSAGE_CAP;
}

/**
 * Cursor pagination helpers for conversation history.
 * Cursor format: URI-encoded ISO timestamp + message id for stable ordering.
 */
export function encodeHistoryCursor(createdAt: string, id: string): string {
  return `${encodeURIComponent(createdAt)}~${encodeURIComponent(id)}`;
}

export function decodeHistoryCursor(cursor: string): { createdAt: string; id: string } | null {
  try {
    const sep = cursor.indexOf('~');
    if (sep <= 0) return null;
    const createdAt = decodeURIComponent(cursor.slice(0, sep));
    const id = decodeURIComponent(cursor.slice(sep + 1));
    if (!createdAt || !id) return null;
    return { createdAt, id };
  } catch {
    return null;
  }
}

export function encodeConversationCursor(updatedAt: string, id: string): string {
  return encodeHistoryCursor(updatedAt, id);
}

export function decodeConversationCursor(cursor: string): { updatedAt: string; id: string } | null {
  const decoded = decodeHistoryCursor(cursor);
  if (!decoded) return null;
  return { updatedAt: decoded.createdAt, id: decoded.id };
}
