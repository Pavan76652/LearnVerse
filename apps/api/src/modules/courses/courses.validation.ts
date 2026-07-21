import { z } from 'zod';
import { COURSE_STATUSES } from '@learnverse/types';

/** Canonical course-status enum derived from the shared lifecycle definition. */
export const courseStatusSchema = z.enum(COURSE_STATUSES);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: courseStatusSchema.optional(),
});

export const courseIdParamSchema = z.object({
  courseId: z.string().uuid(),
});

export const lessonIdParamSchema = z.object({
  lessonId: z.string().uuid(),
});

export const createCourseSchema = z.object({
  slug: z.string().trim().min(3).max(160).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(255),
  subtitle: z.string().trim().max(255).optional(),
  description: z.string().trim().optional(),
  coverImageUrl: z.string().url().optional(),
  estimatedMinutes: z.coerce.number().int().min(0).default(0),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export const updateCourseSchema = createCourseSchema
  .omit({ slug: true, title: true })
  .extend({
    slug: z.string().trim().min(3).max(160).regex(/^[a-z0-9-]+$/).optional(),
    title: z.string().trim().min(2).max(255).optional(),
    subtitle: z.string().trim().max(255).nullable().optional(),
    description: z.string().trim().nullable().optional(),
    coverImageUrl: z.string().url().nullable().optional(),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).nullable().optional(),
    status: courseStatusSchema.optional(),
    estimatedReleaseAt: z.coerce.date().nullable().optional(),
  });

export const createModuleSchema = z.object({
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateModuleSchema = createModuleSchema.partial();

export const createChapterSchema = z.object({
  moduleId: z.string().uuid(),
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateChapterSchema = createChapterSchema.omit({ moduleId: true }).partial();

export const createLessonSchema = z.object({
  chapterId: z.string().uuid(),
  slug: z.string().trim().min(3).max(160).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(255),
  summary: z.string().trim().optional(),
  estimatedMinutes: z.coerce.number().int().min(0).default(0),
  revisionEnabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateLessonSchema = createLessonSchema.omit({ chapterId: true }).partial();

export const adminLessonListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: z.enum(['draft', 'published']).optional(),
  courseId: z.string().uuid().optional(),
});

export const createTopicSchema = z.object({
  lessonId: z.string().uuid(),
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateTopicSchema = createTopicSchema.omit({ lessonId: true }).partial();

export const createContentBlockSchema = z.object({
  topicId: z.string().uuid(),
  blockKey: z
    .enum([
      'Introduction',
      'LearningObjectives',
      'Prerequisites',
      'RealWorldStory',
      'AnimatedExplanation',
      'VisualFlowchart',
      'ConceptDiagram',
      'MemoryTrick',
      'SyntaxExplanation',
      'InteractiveExamples',
      'CodeExecution',
      'PracticeProblems',
      'Quiz',
      'Assignment',
      'MiniProject',
      'CapstoneProject',
      'InterviewQuestions',
      'CheatSheet',
      'Flashcards',
      'RevisionNotes',
      'AiTutor',
      'NextLesson',
    ])
    .optional(),
  type: z.enum([
    'markdown',
    'rich_text',
    'image',
    'video',
    'animation',
    'interactive_diagram',
    'flowchart',
    'code_editor',
    'ai_tutor',
    'heading',
    'paragraph',
    'code',
    'callout',
    'cheat_sheet',
    'quiz',
    'assignment',
    'project',
    'flashcards',
    'interview_questions',
    'notes',
    'playground',
  ]),
  title: z.string().trim().max(255).optional(),
  content: z.string().optional(),
  contentJson: z.unknown().optional(),
  assetUrl: z.string().url().optional(),
  metadata: z.unknown().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateContentBlockSchema = createContentBlockSchema.omit({ topicId: true }).partial();

export const createQuizSchema = z.object({
  lessonId: z.string().uuid(),
  title: z.string().trim().min(2).max(255),
  passingScore: z.coerce.number().int().min(0).max(100).default(70),
  maxAttempts: z.coerce.number().int().min(1).max(20).default(3),
  timeLimitSeconds: z.coerce.number().int().min(0).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
export const updateQuizSchema = createQuizSchema.omit({ lessonId: true }).partial();

export const createAssignmentSchema = z.object({
  lessonId: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(255),
  instructions: z.string().min(1),
  dueAt: z.string().datetime().optional(),
  maxScore: z.coerce.number().int().min(1).max(1000).default(100),
});
export const updateAssignmentSchema = createAssignmentSchema.partial();

export const createProjectSchema = z.object({
  lessonId: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(255),
  brief: z.string().min(1),
  rubricJson: z.unknown().optional(),
  maxScore: z.coerce.number().int().min(1).max(1000).default(100),
});
export const updateProjectSchema = createProjectSchema.partial();

export const createCapstoneProjectSchema = z.object({
  title: z.string().trim().min(2).max(255),
  brief: z.string().min(1),
  rubricJson: z.unknown().optional(),
  maxScore: z.coerce.number().int().min(1).max(1000).default(100),
});
export const updateCapstoneProjectSchema = createCapstoneProjectSchema.partial();

export const enrollSchema = z.object({
  courseId: z.string().uuid(),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().uuid(),
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
  completionPct: z.coerce.number().min(0).max(100).optional(),
  timeSpentSeconds: z.coerce.number().int().min(0).default(0),
});

export const quizAttemptSchema = z.object({
  lessonId: z.string().uuid(),
  quizId: z.string().uuid(),
  score: z.coerce.number().min(0).max(100),
  answersJson: z.unknown().optional(),
});

export const assignmentSubmissionSchema = z.object({
  lessonId: z.string().uuid().optional(),
  assignmentId: z.string().uuid(),
  content: z.string().optional(),
  contentJson: z.unknown().optional(),
});

export const projectSubmissionSchema = z.object({
  lessonId: z.string().uuid().optional(),
  miniProjectId: z.string().uuid().optional(),
  capstoneProjectId: z.string().uuid().optional(),
  content: z.string().optional(),
  repositoryUrl: z.string().url().optional(),
  demoUrl: z.string().url().optional(),
});

export const noteSchema = z.object({
  lessonId: z.string().uuid(),
  content: z.string().min(1),
  isRevision: z.boolean().default(false),
});

export const bookmarkSchema = z.object({
  lessonId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  contentBlockId: z.string().uuid().optional(),
  note: z.string().optional(),
});

export const commentSchema = z.object({
  lessonId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  body: z.string().min(1),
});

export const revisionSessionSchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid().optional(),
  durationSeconds: z.coerce.number().int().min(1),
  notes: z.string().optional(),
});

export const createFlashcardSetSchema = z.object({
  lessonId: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().optional(),
});

export const updateFlashcardSetSchema = z.object({
  title: z.string().trim().min(2).max(255).optional(),
  description: z.string().trim().nullable().optional(),
  lessonId: z.string().uuid().nullable().optional(),
});

export const createFlashcardSchema = z.object({
  setId: z.string().uuid(),
  front: z.string().min(1),
  back: z.string().min(1),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateFlashcardSchema = z.object({
  front: z.string().min(1).optional(),
  back: z.string().min(1).optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});
