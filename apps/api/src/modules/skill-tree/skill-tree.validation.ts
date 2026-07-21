import { z } from 'zod';

export const skillTreeQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
});
