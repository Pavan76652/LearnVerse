import { z } from 'zod';

export const createTutorSessionSchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  title: z.string().trim().max(255).optional(),
});

export const sendTutorMessageSchema = z.object({
  sessionId: z.string().uuid().optional(),
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(8000),
  lessonContext: z.string().max(32000).optional(),
});

export const executeCodeSchema = z.object({
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  language: z.enum(['python', 'javascript']),
  sourceCode: z.string().min(1).max(50000),
});

export const traceCodeSchema = z.object({
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  sourceCode: z.string().min(1).max(50000),
  maxSteps: z.number().int().min(10).max(500).optional(),
  timeoutMs: z.number().int().min(1000).max(30000).optional(),
});

export const autoSaveSchema = z.object({
  blockId: z.string().uuid().optional(),
  draftJson: z.unknown(),
});

export const recordFlashcardReviewSchema = z.object({
  flashcardId: z.string().uuid(),
  knewAnswer: z.boolean(),
});
