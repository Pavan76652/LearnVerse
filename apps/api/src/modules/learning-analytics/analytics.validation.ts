import { z } from 'zod';

export const analyticsRangeSchema = z.object({
  range: z.enum(['7d', '30d', '90d', '365d']).optional().default('30d'),
});

export const learningCalendarQuerySchema = z.object({
  view: z.enum(['month', 'week']).optional().default('month'),
  /** Anchor day `YYYY-MM-DD` — month of this day, or week containing this day. */
  anchor: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export const recommendationIdSchema = z.object({
  recommendationId: z.string().uuid(),
});
