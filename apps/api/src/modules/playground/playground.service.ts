import { randomBytes } from 'node:crypto';
import type { PlaygroundMode, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
import { executeCode as aiExecuteCode } from '../../lib/ai-service-client.js';
import { completeTutor } from '../ai-tutor/ai-tutor.service.js';
import { onPlaygroundUsage } from '../gamification/gamification.engine.js';

function toJson<T>(value: T): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

function generateShareSlug(): string {
  return randomBytes(6).toString('base64url').slice(0, 10);
}

function resolveExecutionLanguage(
  mode: PlaygroundMode,
  files: Array<{ language: string; isEntry?: boolean | null }>,
  activeLanguage?: string,
): 'python' | 'javascript' | 'typescript' | 'sql' {
  if (mode === 'sql') return 'sql';
  if (mode === 'web') return 'javascript';

  const lang = activeLanguage ?? files.find((f) => f.isEntry)?.language ?? files[0]?.language ?? 'javascript';
  if (lang === 'python') return 'python';
  if (lang === 'typescript') return 'typescript';
  if (lang === 'sql') return 'sql';
  return 'javascript';
}

function getSourceCode(
  mode: PlaygroundMode,
  files: Array<{ id: string; name: string; language: string; content: string; isEntry?: boolean | null }>,
  activeFileId?: string,
): { source: string; language: string } {
  if (mode === 'web') {
    const js = files.find((f) => f.language === 'javascript' || f.name.endsWith('.js'));
    return { source: js?.content ?? '', language: 'javascript' };
  }

  const active = activeFileId
    ? files.find((f) => f.id === activeFileId)
    : files.find((f) => f.isEntry) ?? files[0];

  return { source: active?.content ?? '', language: active?.language ?? 'javascript' };
}

export async function createSession(
  userId: string,
  input: {
    title?: string;
    mode: PlaygroundMode;
    files: unknown[];
    lessonId?: string;
    contentBlockId?: string;
  },
) {
  return prisma.playgroundSession.create({
    data: {
      userId,
      title: input.title ?? 'Untitled Playground',
      mode: input.mode,
      filesJson: toJson(input.files),
      lessonId: input.lessonId ?? null,
      contentBlockId: input.contentBlockId ?? null,
    },
  });
}

export async function getSession(sessionId: string, userId: string) {
  const session = await prisma.playgroundSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) throw new NotFoundError('Playground session', sessionId);
  return session;
}

export async function listSessions(userId: string, limit = 20) {
  return prisma.playgroundSession.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    take: limit,
    select: {
      id: true,
      title: true,
      mode: true,
      shareSlug: true,
      lessonId: true,
      contentBlockId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function saveSession(
  sessionId: string,
  userId: string,
  input: {
    title?: string;
    mode: PlaygroundMode;
    files: unknown[];
    lessonId?: string;
    contentBlockId?: string;
  },
) {
  const session = await prisma.playgroundSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) throw new NotFoundError('Playground session', sessionId);

  return prisma.playgroundSession.update({
    where: { id: sessionId },
    data: {
      title: input.title,
      mode: input.mode,
      filesJson: toJson(input.files),
      lessonId: input.lessonId ?? session.lessonId,
      contentBlockId: input.contentBlockId ?? session.contentBlockId,
    },
  });
}

export async function deleteSession(sessionId: string, userId: string) {
  const session = await prisma.playgroundSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) throw new NotFoundError('Playground session', sessionId);
  await prisma.playgroundSession.delete({ where: { id: sessionId } });
  return { id: sessionId };
}

export async function executePlayground(
  userId: string,
  input: {
    mode: PlaygroundMode;
    files: Array<{ id: string; name: string; language: string; content: string; isEntry?: boolean | null }>;
    activeFileId?: string;
    stdin?: string;
    lessonId?: string;
    contentBlockId?: string;
    sessionId?: string;
  },
) {
  const { source, language: activeLang } = getSourceCode(input.mode, input.files, input.activeFileId);
  const execLanguage = resolveExecutionLanguage(input.mode, input.files, activeLang);

  const result = await aiExecuteCode({
    language: execLanguage,
    sourceCode: source || input.files.map((f) => f.content).join('\n\n'),
    files: input.files.map((f) => ({
      name: f.name,
      language: f.language,
      content: f.content,
      isEntry: f.isEntry ?? false,
    })),
    stdin: input.stdin,
  });

  const attempt = await prisma.codeExecutionAttempt.create({
    data: {
      userId,
      lessonId: input.lessonId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      playgroundSessionId: input.sessionId ?? null,
      language: execLanguage,
      sourceCode: source,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      durationMs: result.durationMs,
    },
  });

  const xpAward =
    result.exitCode === 0
      ? await onPlaygroundUsage(userId, {
          sessionId: input.sessionId,
          success: true,
        }).catch(() => null)
      : null;

  return {
    attemptId: attempt.id,
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    durationMs: result.durationMs,
    previewHtml: result.previewHtml ?? null,
    tableResult:
      result.tableColumns && result.tableRows
        ? { columns: result.tableColumns, rows: result.tableRows }
        : null,
    xpAward: xpAward?.awarded ? xpAward : null,
  };
}

export async function listAttempts(sessionId: string, userId: string) {
  const session = await prisma.playgroundSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) throw new NotFoundError('Playground session', sessionId);

  return prisma.codeExecutionAttempt.findMany({
    where: { playgroundSessionId: sessionId },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id: true,
      language: true,
      stdout: true,
      stderr: true,
      exitCode: true,
      durationMs: true,
      createdAt: true,
    },
  });
}

export async function createShare(
  userId: string,
  input: { title: string; mode: PlaygroundMode; files: unknown[] },
) {
  const slug = generateShareSlug();
  const session = await prisma.playgroundSession.create({
    data: {
      userId,
      title: input.title,
      mode: input.mode,
      filesJson: toJson(input.files),
      shareSlug: slug,
    },
  });

  return {
    slug,
    sessionId: session.id,
    url: `/playground/share/${slug}`,
  };
}

export async function getShare(slug: string) {
  const session = await prisma.playgroundSession.findFirst({
    where: { shareSlug: slug },
  });
  if (!session) throw new NotFoundError('Playground share', slug);

  return {
    title: session.title,
    mode: session.mode,
    files: session.filesJson,
    updatedAt: session.updatedAt,
  };
}

const AI_ASSIST_MESSAGES = {
  explain: 'Explain what this Python code does step by step. Cover variables, control flow, and output.',
  optimize:
    'Review this Python code and suggest concrete performance and readability optimizations. List specific changes with examples.',
  hint: 'Give a helpful hint to solve the problem in this Python code without revealing the full solution.',
  debug:
    'Debug this Python code. Identify the root cause, point to the failing line, and provide the smallest corrected code snippet. Explain why the fix works.',
} as const;

async function resolvePlaygroundCourseId(): Promise<string> {
  const preferred = await prisma.course.findFirst({
    where: { slug: 'python-complete', deletedAt: null },
    select: { id: true },
  });
  if (preferred) return preferred.id;

  const fallback = await prisma.course.findFirst({
    where: { deletedAt: null, status: 'published' },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });
  if (!fallback) throw new NotFoundError('Course', 'playground-default');
  return fallback.id;
}

export async function aiAssist(
  userId: string,
  input: {
    action: 'explain' | 'optimize' | 'hint' | 'debug';
    sourceCode: string;
    language?: 'html' | 'css' | 'javascript' | 'typescript' | 'python' | 'sql';
    stderr?: string;
    tutorSessionId?: string;
  },
) {
  const courseId = await resolvePlaygroundCourseId();
  const mode =
    input.action === 'explain'
      ? 'code_explain'
      : input.action === 'optimize' || input.action === 'debug'
        ? 'code_review'
        : 'hint';
  const message =
    input.stderr && (input.action === 'hint' || input.action === 'debug')
      ? `${AI_ASSIST_MESSAGES[input.action]}\n\nError output:\n${input.stderr}`
      : AI_ASSIST_MESSAGES[input.action];

  const result = await completeTutor(userId, {
    sessionId: input.tutorSessionId,
    courseId,
    message,
    mode,
    context: {
      code: input.sourceCode,
      language: input.language ?? 'python',
      topic: `${input.language ?? 'python'} Playground`,
    },
    lessonContext: `Student is practicing ${input.language ?? 'python'} in the reusable playground IDE.`,
  });

  return {
    reply: result.assistantMessage.content,
    sessionId: result.sessionId,
    mode,
    usage: result.usage,
  };
}
