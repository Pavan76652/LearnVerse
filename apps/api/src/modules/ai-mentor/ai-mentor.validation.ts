import { z } from 'zod';

const mentorIntentSchema = z.enum([
  'explain_concept',
  'give_hint',
  'answer_question',
  'recommend_lesson',
  'motivate',
  'encourage_practice',
  'explain_quiz_mistake',
  'review_code',
]);

const mentorSurfaceSchema = z.enum([
  'global',
  'lesson',
  'quiz',
  'playground',
  'profile',
  'calendar',
  'skill_tree',
]);

const mentorConversationStatusSchema = z.enum(['active', 'archived']);

const mentorContextSchema = z
  .object({
    surface: mentorSurfaceSchema.optional(),
    courseId: z.string().uuid().optional(),
    courseTitle: z.string().max(500).optional(),
    lessonId: z.string().uuid().optional(),
    lessonTitle: z.string().max(500).optional(),
    lessonSummary: z.string().max(8000).optional(),
    blockContent: z.string().max(32000).optional(),
    topic: z.string().max(500).optional(),
    concept: z.string().max(500).optional(),
    quizQuestionId: z.string().max(200).optional(),
    quizQuestion: z.string().max(4000).optional(),
    quizOptions: z.array(z.string().max(500)).max(10).optional(),
    selectedAnswer: z.string().max(2000).optional(),
    correctAnswer: z.string().max(2000).optional(),
    quizAttemptId: z.string().uuid().optional(),
    code: z.string().max(50000).optional(),
    language: z.string().max(64).optional(),
    playgroundSessionId: z.string().uuid().optional(),
    streakDays: z.number().int().min(0).max(10000).optional(),
    level: z.number().int().min(0).max(10000).optional(),
    xp: z.number().int().min(0).optional(),
    completedLessons: z.array(z.string().max(200)).max(100).optional(),
    weakTopics: z.array(z.string().max(200)).max(50).optional(),
    goals: z.array(z.string().max(500)).max(20).optional(),
    interests: z.array(z.string().max(500)).max(20).optional(),
  })
  .optional();

export const createMentorConversationSchema = z.object({
  title: z.string().trim().max(255).optional(),
  surface: mentorSurfaceSchema.optional(),
  intent: mentorIntentSchema.optional(),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  context: mentorContextSchema,
});

export const updateMentorConversationSchema = z
  .object({
    title: z.string().trim().max(255).optional(),
    status: mentorConversationStatusSchema.optional(),
    activeIntent: mentorIntentSchema.nullable().optional(),
    context: mentorContextSchema,
  })
  .refine((b) => Object.keys(b).length > 0, { message: 'At least one field is required' });

export const sendMentorMessageSchema = z.object({
  content: z.string().trim().min(1).max(8000),
  intent: mentorIntentSchema.optional(),
  context: mentorContextSchema,
});

export const listMentorConversationsSchema = z.object({
  status: mentorConversationStatusSchema.optional(),
  surface: mentorSurfaceSchema.optional(),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().max(500).optional(),
});

export const mentorHistorySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().max(500).optional(),
  direction: z.enum(['older', 'newer']).optional(),
});

export const mentorSuggestionsSchema = z.object({
  surface: mentorSurfaceSchema.optional(),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  context: mentorContextSchema,
});
