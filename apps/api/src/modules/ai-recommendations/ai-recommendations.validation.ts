import { z } from 'zod';

export const recommendationIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const refreshQuerySchema = z.object({
  refresh: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value !== 'false'),
});
