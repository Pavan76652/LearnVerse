import { z } from 'zod';
import { LESSON_SECTION_TYPES } from './sections.js';

/** Zod validation for lesson section settings and CRUD requests. */

export const lessonSectionTypeSchema = z.enum(LESSON_SECTION_TYPES);

const heroSettingsSchema = z.object({
  subtitle: z.string().nullable().optional(),
  illustrationUrl: z.string().nullable().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).nullable().optional(),
  estimatedMinutes: z.number().int().min(0).nullable().optional(),
  xpReward: z.number().int().min(0).optional(),
  showLearningObjectives: z.boolean().optional(),
  showContinueButton: z.boolean().optional(),
});

const storySettingsSchema = z.object({
  characters: z.array(z.enum(['mentor', 'student', 'robot', 'mascot', 'narrator'])).optional(),
  transition: z.enum(['fade', 'slide', 'zoom', 'blur', 'flip', 'reveal']).optional(),
  scenario: z.string().nullable().optional(),
  autoAdvance: z.boolean().optional(),
});

const imageSettingsSchema = z.object({
  fit: z.enum(['contain', 'cover']).optional(),
  allowZoom: z.boolean().optional(),
  showCaption: z.boolean().optional(),
  showAnnotations: z.boolean().optional(),
});

const visualSettingsSchema = z.object({
  defaultPanel: z
    .enum(['flowchart', 'mind_map', 'timeline', 'memory_diagram', 'infographic', 'interactive_diagram'])
    .optional(),
  allowFullscreen: z.boolean().optional(),
  allowDownload: z.boolean().optional(),
  showNotesPanel: z.boolean().optional(),
});

const flowchartSettingsSchema = z.object({
  orientation: z.enum(['vertical', 'horizontal']).optional(),
  interactive: z.boolean().optional(),
  showMinimap: z.boolean().optional(),
});

const mindMapSettingsSchema = z.object({
  initialDepth: z.number().int().min(1).max(6).optional(),
  searchEnabled: z.boolean().optional(),
  focusModeEnabled: z.boolean().optional(),
});

const timelineSettingsSchema = z.object({
  orientation: z.enum(['vertical', 'horizontal']).optional(),
  showProgress: z.boolean().optional(),
});

const interactiveDemoSettingsSchema = z.object({
  demoKind: z.string().nullable().optional(),
  autoplay: z.boolean().optional(),
  showStepControls: z.boolean().optional(),
});

const playgroundSettingsSchema = z.object({
  language: z.enum(['python', 'javascript', 'typescript', 'sql', 'html', 'css']).optional(),
  mode: z.enum(['web', 'script', 'sql']).optional(),
  showVariableInspector: z.boolean().optional(),
  showAiActions: z.boolean().optional(),
});

const practiceSettingsSchema = z.object({
  allowHints: z.boolean().optional(),
  xpPerTask: z.number().int().min(0).optional(),
  showSolutions: z.boolean().optional(),
});

const quizSettingsSchema = z.object({
  passingScore: z.number().int().min(0).max(100).optional(),
  maxAttempts: z.number().int().min(1).max(20).optional(),
  shuffleQuestions: z.boolean().optional(),
  showExplanations: z.boolean().optional(),
});

const summarySettingsSchema = z.object({
  showKeyTakeaways: z.boolean().optional(),
  showNextLesson: z.boolean().optional(),
});

const xpRewardSettingsSchema = z.object({
  xpAmount: z.number().int().min(0).optional(),
  bonusXp: z.number().int().min(0).nullable().optional(),
  badgeId: z.string().nullable().optional(),
  celebration: z.enum(['confetti', 'trophy', 'badge', 'quiet']).optional(),
});

export const SECTION_SETTINGS_SCHEMAS = {
  hero: heroSettingsSchema,
  story: storySettingsSchema,
  image: imageSettingsSchema,
  visual: visualSettingsSchema,
  flowchart: flowchartSettingsSchema,
  mind_map: mindMapSettingsSchema,
  timeline: timelineSettingsSchema,
  interactive_demo: interactiveDemoSettingsSchema,
  playground: playgroundSettingsSchema,
  practice: practiceSettingsSchema,
  quiz: quizSettingsSchema,
  summary: summarySettingsSchema,
  xp_reward: xpRewardSettingsSchema,
} as const;

export function validateSectionSettings<T extends keyof typeof SECTION_SETTINGS_SCHEMAS>(
  type: T,
  settings: unknown,
) {
  return SECTION_SETTINGS_SCHEMAS[type].parse(settings);
}

export const createSectionSchema = z.object({
  lessonId: z.string().uuid(),
  type: lessonSectionTypeSchema,
  title: z.string().trim().max(255).nullable().optional(),
  description: z.string().trim().nullable().optional(),
  settings: z.unknown().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateSectionSchema = z.object({
  title: z.string().trim().max(255).nullable().optional(),
  description: z.string().trim().nullable().optional(),
  status: z.enum(['draft', 'published']).optional(),
  settings: z.unknown().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const reorderSectionsSchema = z.object({
  lessonId: z.string().uuid(),
  items: z.array(z.object({ id: z.string().uuid(), sortOrder: z.number().int().min(0) })),
});
