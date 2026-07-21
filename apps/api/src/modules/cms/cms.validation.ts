import { z } from 'zod';
import { COURSE_STATUSES } from '@learnverse/types';

const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced', 'expert']);
const cmsBlockTypeSchema = z.enum([
  'heading',
  'paragraph',
  'code',
  'image',
  'video',
  'interactive_diagram',
  'flowchart',
  'callout',
  'cheat_sheet',
  'quiz',
  'assignment',
  'project',
  'ai_tutor',
  'playground',
  'flashcards',
  'interview_questions',
  'notes',
  'markdown',
  'rich_text',
  'code_editor',
  'animation',
]);

export const cmsSearchSchema = z.object({
  q: z.string().trim().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createCategorySchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
  parentId: z.string().uuid().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export const updateCmsCourseSchema = z.object({
  title: z.string().trim().min(2).max(255).optional(),
  subtitle: z.string().trim().max(255).nullable().optional(),
  description: z.string().trim().nullable().optional(),
  coverImageUrl: z.string().url().nullable().optional(),
  status: z.enum(COURSE_STATUSES).optional(),
  estimatedMinutes: z.coerce.number().int().min(0).optional(),
  difficulty: difficultySchema.nullable().optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  learningObjectives: z.array(z.string().trim().min(1)).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  prerequisiteCourseIds: z.array(z.string().uuid()).optional(),
});

export const updateLessonCmsSchema = z.object({
  slug: z.string().trim().min(3).max(160).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(255).optional(),
  summary: z.string().trim().nullable().optional(),
  estimatedMinutes: z.coerce.number().int().min(0).optional(),
  revisionEnabled: z.boolean().optional(),
  learningObjectives: z.array(z.string().trim().min(1)).optional(),
  prerequisites: z.array(z.string().trim().min(1)).optional(),
  publishStatus: z.enum(['draft', 'published']).optional(),
});

export const saveLessonBlocksSchema = z.object({
  topicId: z.string().uuid(),
  blocks: z.array(
    z.object({
      id: z.string().uuid().optional(),
      type: cmsBlockTypeSchema,
      blockKey: z.string().nullable().optional(),
      title: z.string().trim().max(255).nullable().optional(),
      content: z.string().nullable().optional(),
      contentJson: z.unknown().nullable().optional(),
      assetUrl: z.string().nullable().optional(),
      metadata: z.unknown().nullable().optional(),
      sortOrder: z.coerce.number().int().min(0),
    }),
  ),
});

export const lessonAutosaveSchema = z.object({
  payloadJson: z.unknown(),
});

export const createVersionSchema = z.object({
  label: z.string().trim().max(255).optional(),
});

export const reorderSchema = z.object({
  entity: z.enum(['module', 'chapter', 'lesson', 'topic', 'content_block', 'quiz_question', 'quiz_option']),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      sortOrder: z.coerce.number().int().min(0),
    }),
  ),
});

export const createCertificateSchema = z.object({
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
  templateJson: z.unknown().optional(),
  minCompletionPct: z.coerce.number().min(0).max(100).default(100),
  isActive: z.boolean().default(true),
});

export const updateCertificateSchema = createCertificateSchema.partial();

export const createQuizQuestionSchema = z.object({
  prompt: z.string().trim().min(1),
  explanation: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  options: z
    .array(
      z.object({
        text: z.string().trim().min(1),
        isCorrect: z.boolean().default(false),
        sortOrder: z.coerce.number().int().min(0).default(0),
      }),
    )
    .optional(),
});

export const updateQuizQuestionSchema = createQuizQuestionSchema.omit({ options: true }).partial();

export const createQuizOptionSchema = z.object({
  text: z.string().trim().min(1),
  isCorrect: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateQuizOptionSchema = createQuizOptionSchema.partial();
