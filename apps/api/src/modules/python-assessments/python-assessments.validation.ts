import { z } from 'zod';

export const assessmentSlugParamSchema = z.object({
  slug: z.string().min(2).max(120),
});

export const attemptIdParamSchema = z.object({
  attemptId: z.string().uuid(),
});

export const startAssessmentSchema = z.object({
  assessmentId: z.string().uuid().optional(),
});

export const submitAssessmentSchema = z.object({
  answers: z.record(z.string().uuid(), z.unknown()),
  timeSpentSeconds: z.number().int().min(0).max(7200),
});

export const leaderboardQuerySchema = z.object({
  assessmentId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
