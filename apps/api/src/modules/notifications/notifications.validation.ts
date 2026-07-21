import { z } from 'zod';

const categorySchema = z.enum([
  'success',
  'warning',
  'error',
  'achievement',
  'course',
  'ai_tutor',
  'system',
]);

const prioritySchema = z.enum(['low', 'normal', 'high', 'urgent']);

/** Relative app paths only — blocks open redirects via // or absolute URLs. */
const relativeActionUrlSchema = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .refine(
    (value) =>
      value == null ||
      value === '' ||
      (value.startsWith('/') && !value.startsWith('//') && !value.includes('://')),
    { message: 'actionUrl must be a relative path starting with /' },
  );

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  category: categorySchema.optional(),
  isRead: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
  priority: prioritySchema.optional(),
});

export const notificationIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createNotificationBodySchema = z.object({
  userId: z.string().uuid().optional(),
  category: categorySchema,
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(4000),
  icon: z.string().trim().max(64).nullable().optional(),
  priority: prioritySchema.optional().default('normal'),
  actionLabel: z.string().trim().max(100).nullable().optional(),
  actionUrl: relativeActionUrlSchema,
  metadata: z.record(z.unknown()).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});
