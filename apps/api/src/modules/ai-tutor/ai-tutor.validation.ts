import { z } from 'zod';

const tutorModeSchema = z.enum([
  'chat',
  'hint',
  'step_by_step',
  'code_explain',
  'code_review',
  'quiz_explain',
  'flashcards_generate',
  'revision_notes',
  'study_plan',
  'interview_questions',
  'practice_questions',
  'project_guidance',
  'recommendations',
]);

const explanationLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);

const tutorContextSchema = z
  .object({
    lessonTitle: z.string().max(500).optional(),
    lessonSummary: z.string().max(8000).optional(),
    blockContent: z.string().max(32000).optional(),
    code: z.string().max(50000).optional(),
    language: z.string().max(64).optional(),
    quizQuestion: z.string().max(4000).optional(),
    quizOptions: z.array(z.string().max(500)).max(10).optional(),
    projectBrief: z.string().max(8000).optional(),
    topic: z.string().max(500).optional(),
    goals: z.array(z.string().max(500)).max(20).optional(),
    completedLessons: z.array(z.string().max(500)).max(50).optional(),
    interests: z.array(z.string().max(500)).max(20).optional(),
  })
  .optional();

export const createAiTutorSessionSchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  title: z.string().trim().max(255).optional(),
  mode: tutorModeSchema.optional(),
  explanationLevel: explanationLevelSchema.optional(),
  context: tutorContextSchema,
});

export const updateAiTutorSessionSchema = z.object({
  title: z.string().trim().max(255).optional(),
  mode: tutorModeSchema.optional(),
  explanationLevel: explanationLevelSchema.optional(),
  context: tutorContextSchema,
});

export const tutorCompleteSchema = z.object({
  sessionId: z.string().uuid().optional(),
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(8000),
  mode: tutorModeSchema.optional(),
  explanationLevel: explanationLevelSchema.optional(),
  context: tutorContextSchema,
  lessonContext: z.string().max(32000).optional(),
});

export const listAiTutorSessionsSchema = z.object({
  lessonId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
});
