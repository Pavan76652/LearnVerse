import { z } from 'zod';

export const studentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(['recent', 'study_time', 'streak', 'lessons']).optional().default('recent'),
});

export const studentDetailParamsSchema = z.object({
  userId: z.string().uuid(),
});

export const studentDetailQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d', '365d']).optional().default('30d'),
});
