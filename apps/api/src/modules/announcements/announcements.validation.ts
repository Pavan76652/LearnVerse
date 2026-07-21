import { z } from 'zod';

const targetTypeSchema = z.enum(['all_students', 'course', 'user']);
const statusSchema = z.enum(['draft', 'scheduled', 'sent']);

export const listAnnouncementsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  status: statusSchema.optional(),
  search: z.string().trim().max(120).optional(),
});

export const announcementIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createAnnouncementBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(8000),
    targetType: targetTypeSchema,
    courseId: z.string().uuid().nullable().optional(),
    userId: z.string().uuid().nullable().optional(),
    href: z.string().trim().max(500).nullable().optional(),
    actionLabel: z.string().trim().max(100).nullable().optional(),
    scheduleAt: z.string().datetime().nullable().optional(),
    sendImmediately: z.boolean().optional().default(false),
  })
  .superRefine((value, ctx) => {
    if (value.targetType === 'course' && !value.courseId) {
      ctx.addIssue({ code: 'custom', path: ['courseId'], message: 'Required for course targeting' });
    }
    if (value.targetType === 'user' && !value.userId) {
      ctx.addIssue({ code: 'custom', path: ['userId'], message: 'Required for user targeting' });
    }
  });

export const updateAnnouncementBodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  body: z.string().trim().min(1).max(8000).optional(),
  targetType: targetTypeSchema.optional(),
  courseId: z.string().uuid().nullable().optional(),
  userId: z.string().uuid().nullable().optional(),
  href: z.string().trim().max(500).nullable().optional(),
  actionLabel: z.string().trim().max(100).nullable().optional(),
  scheduleAt: z.string().datetime().nullable().optional(),
  clearSchedule: z.boolean().optional(),
});

export const scheduleAnnouncementBodySchema = z.object({
  scheduleAt: z.string().datetime(),
});
