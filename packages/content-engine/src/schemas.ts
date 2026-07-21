import { z } from 'zod';
import { CONTENT_BLOCK_TYPES } from './types.js';

const headingSchema = z.object({
  level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
  text: z.string().min(1),
  anchor: z.string().nullable().optional(),
});

const paragraphSchema = z.object({ markdown: z.string() });

const calloutSchema = z.object({
  variant: z.enum(['info', 'success', 'warning', 'danger', 'neutral']),
  title: z.string().nullable().optional(),
  markdown: z.string(),
});

const tipSchema = z.object({
  title: z.string().nullable().optional(),
  markdown: z.string(),
});

const warningSchema = z.object({
  title: z.string().nullable().optional(),
  markdown: z.string(),
});

const formulaSchema = z.object({
  latex: z.string().min(1),
  displayMode: z.boolean().optional(),
  caption: z.string().nullable().optional(),
});

const codeBlockSchema = z.object({
  language: z.string().min(1),
  code: z.string(),
  filename: z.string().nullable().optional(),
  showLineNumbers: z.boolean().optional(),
});

const codePlaygroundSchema = z.object({
  mode: z.enum(['web', 'script', 'sql']).optional(),
  language: z.enum(['python', 'javascript', 'typescript', 'sql', 'html', 'css']),
  starterCode: z.string(),
  solutionCode: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
  readOnly: z.boolean().optional(),
  files: z
    .array(
      z.object({
        name: z.string(),
        language: z.enum(['html', 'css', 'javascript', 'typescript', 'python', 'sql']),
        content: z.string(),
        isEntry: z.boolean().optional(),
      }),
    )
    .optional(),
});

const imageSchema = z.object({
  url: z.string(),
  alt: z.string(),
  caption: z.string().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});

const videoSchema = z.object({
  url: z.string(),
  title: z.string().nullable().optional(),
  posterUrl: z.string().nullable().optional(),
  captionsUrl: z.string().nullable().optional(),
});

const audioSchema = z.object({
  url: z.string(),
  title: z.string().nullable().optional(),
  transcript: z.string().nullable().optional(),
});

const animationSchema = z.object({
  markdown: z.string().nullable().optional(),
  assetUrl: z.string().nullable().optional(),
  autoplay: z.boolean().optional(),
});

const flowchartSchema = z.object({
  mermaid: z.string().min(1),
  title: z.string().nullable().optional(),
});

const mindMapSchema = z.object({
  mermaid: z.string().min(1),
  title: z.string().nullable().optional(),
});

const timelineSchema = z.object({
  title: z.string().nullable().optional(),
  events: z.array(
    z.object({
      id: z.string().uuid(),
      date: z.string(),
      title: z.string(),
      description: z.string().nullable().optional(),
    }),
  ),
});

const interactiveDiagramSchema = z.object({
  kind: z.string().nullable().optional(),
  data: z.record(z.unknown()).nullable().optional(),
  title: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  mermaid: z.string().nullable().optional(),
});

const interactiveLearningSchema = z.object({
  title: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
  blocks: z.array(z.record(z.unknown())).default([]),
});

const tableSchema = z.object({
  title: z.string().nullable().optional(),
  columns: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      align: z.enum(['left', 'center', 'right']).optional(),
    }),
  ),
  rows: z.array(z.record(z.string())),
  caption: z.string().nullable().optional(),
});

const quizSchema = z.object({
  title: z.string().min(1),
  passingScore: z.number().min(0).max(100).optional(),
  xpReward: z.number().int().min(0).optional(),
  shuffleQuestions: z.boolean().optional(),
  questions: z.array(
    z.object({
      id: z.string().uuid(),
      type: z
        .enum([
          'single_choice',
          'multiple_choice',
          'true_false',
          'fill_blank',
          'drag_drop',
          'match_columns',
          'code_output',
          'ordering',
        ])
        .optional(),
      prompt: z.string(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
      xpReward: z.number().int().min(0).optional(),
      hint: z.string().nullable().optional(),
      explanation: z.string().nullable().optional(),
      options: z.array(
        z.object({
          id: z.string().uuid(),
          text: z.string(),
          isCorrect: z.boolean(),
        }),
      ),
      correctAnswer: z.boolean().optional(),
      acceptedAnswers: z.array(z.string()).optional(),
      caseSensitive: z.boolean().optional(),
      dragItems: z
        .array(z.object({ id: z.string().uuid(), text: z.string(), targetId: z.string().uuid() }))
        .optional(),
      dropTargets: z
        .array(z.object({ id: z.string().uuid(), label: z.string() }))
        .optional(),
      pairs: z
        .array(z.object({ id: z.string().uuid(), left: z.string(), right: z.string() }))
        .optional(),
      language: z.string().optional(),
      code: z.string().optional(),
      acceptedOutputs: z.array(z.string()).optional(),
      orderingItems: z
        .array(z.object({ id: z.string().uuid(), text: z.string() }))
        .optional(),
    }),
  ),
});

const assignmentSchema = z.object({
  title: z.string().min(1),
  instructions: z.string(),
  maxScore: z.number().optional(),
  dueInDays: z.number().nullable().optional(),
});

const flashcardsSchema = z.object({
  title: z.string().min(1),
  cards: z.array(
    z.object({
      id: z.string().uuid(),
      front: z.string(),
      back: z.string(),
    }),
  ),
});

const cheatSheetSchema = z.object({
  title: z.string().nullable().optional(),
  markdown: z.string(),
});

const interviewQuestionsSchema = z.object({
  title: z.string().nullable().optional(),
  questions: z.array(
    z.object({
      id: z.string().uuid(),
      question: z.string(),
      answer: z.string().nullable().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    }),
  ),
});

const miniProjectSchema = z.object({
  title: z.string().min(1),
  brief: z.string(),
  rubric: z.string().nullable().optional(),
  maxScore: z.number().optional(),
});

const capstoneProjectSchema = z.object({
  title: z.string().min(1),
  brief: z.string(),
  rubric: z.string().nullable().optional(),
  maxScore: z.number().optional(),
});

const aiTutorSchema = z.object({
  title: z.string().nullable().optional(),
  prompt: z.string().nullable().optional(),
  context: z.string().nullable().optional(),
  suggestedPrompts: z.array(z.string()).optional(),
});

const downloadResourcesSchema = z.object({
  title: z.string().nullable().optional(),
  resources: z.array(
    z.object({
      id: z.string().uuid(),
      label: z.string(),
      url: z.string(),
      fileType: z.string().nullable().optional(),
      sizeLabel: z.string().nullable().optional(),
    }),
  ),
});

const externalLinksSchema = z.object({
  title: z.string().nullable().optional(),
  links: z.array(
    z.object({
      id: z.string().uuid(),
      label: z.string(),
      url: z.string().url(),
      description: z.string().nullable().optional(),
    }),
  ),
});

const learningObjectivesSchema = z.object({
  title: z.string().nullable().optional(),
  objectives: z.array(z.string()),
});

const prerequisitesSchema = z.object({
  title: z.string().nullable().optional(),
  items: z.array(z.string()),
});

const summarySchema = z.object({
  title: z.string().nullable().optional(),
  markdown: z.string(),
});

export const BLOCK_PAYLOAD_SCHEMAS = {
  heading: headingSchema,
  paragraph: paragraphSchema,
  callout: calloutSchema,
  tip: tipSchema,
  warning: warningSchema,
  formula: formulaSchema,
  code_block: codeBlockSchema,
  code_playground: codePlaygroundSchema,
  image: imageSchema,
  video: videoSchema,
  audio: audioSchema,
  animation: animationSchema,
  flowchart: flowchartSchema,
  mind_map: mindMapSchema,
  timeline: timelineSchema,
  interactive_diagram: interactiveDiagramSchema,
  interactive_learning: interactiveLearningSchema,
  table: tableSchema,
  quiz: quizSchema,
  assignment: assignmentSchema,
  flashcards: flashcardsSchema,
  cheat_sheet: cheatSheetSchema,
  interview_questions: interviewQuestionsSchema,
  mini_project: miniProjectSchema,
  capstone_project: capstoneProjectSchema,
  ai_tutor: aiTutorSchema,
  download_resources: downloadResourcesSchema,
  external_links: externalLinksSchema,
  learning_objectives: learningObjectivesSchema,
  prerequisites: prerequisitesSchema,
  summary: summarySchema,
} as const;

export const contentBlockTypeSchema = z.enum(CONTENT_BLOCK_TYPES);

export const createBlockSchema = z.object({
  topicId: z.string().uuid(),
  type: contentBlockTypeSchema,
  title: z.string().nullable().optional(),
  payload: z.unknown(),
  sortOrder: z.number().int().min(0).optional(),
  librarySourceId: z.string().uuid().nullable().optional(),
});

export const updateBlockSchema = z.object({
  title: z.string().nullable().optional(),
  payload: z.unknown().optional(),
  sortOrder: z.number().int().min(0).optional(),
  status: z.enum(['draft', 'published']).optional(),
});

export const reorderBlocksSchema = z.object({
  topicId: z.string().uuid(),
  items: z.array(z.object({ id: z.string().uuid(), sortOrder: z.number().int().min(0) })),
});

export const createLibraryBlockSchema = z.object({
  type: contentBlockTypeSchema,
  name: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  payload: z.unknown(),
});

export const updateLibraryBlockSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  payload: z.unknown().optional(),
});

export const cloneLibraryBlockSchema = z.object({
  topicId: z.string().uuid(),
  sortOrder: z.number().int().min(0).optional(),
});

export const createBlockVersionSchema = z.object({
  label: z.string().max(255).nullable().optional(),
});

export function validateBlockPayload<T extends keyof typeof BLOCK_PAYLOAD_SCHEMAS>(
  type: T,
  payload: unknown,
) {
  return BLOCK_PAYLOAD_SCHEMAS[type].parse(payload);
}
