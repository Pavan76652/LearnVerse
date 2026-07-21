import { z } from 'zod';

const playgroundFileSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  language: z.enum(['html', 'css', 'javascript', 'typescript', 'python', 'sql']),
  content: z.string().max(100000),
  isEntry: z.boolean().optional(),
});

export const saveSessionSchema = z.object({
  title: z.string().max(255).optional(),
  mode: z.enum(['web', 'script', 'sql']),
  files: z.array(playgroundFileSchema).min(1).max(20),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
});

export const executePlaygroundSchema = z.object({
  mode: z.enum(['web', 'script', 'sql']),
  files: z.array(playgroundFileSchema).min(1).max(20),
  activeFileId: z.string().uuid().optional(),
  stdin: z.string().max(10000).optional(),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
});

export const createShareSchema = z.object({
  title: z.string().min(1).max(255),
  mode: z.enum(['web', 'script', 'sql']),
  files: z.array(playgroundFileSchema).min(1).max(20),
});

export const sessionIdParamSchema = z.object({
  sessionId: z.string().uuid(),
});

export const shareSlugParamSchema = z.object({
  slug: z.string().min(4).max(32),
});

export const aiAssistSchema = z.object({
  action: z.enum(['explain', 'optimize', 'hint', 'debug']),
  sourceCode: z.string().min(1).max(50000),
  language: z.enum(['html', 'css', 'javascript', 'typescript', 'python', 'sql']).default('python'),
  stderr: z.string().max(10000).optional(),
  tutorSessionId: z.string().uuid().optional(),
});
