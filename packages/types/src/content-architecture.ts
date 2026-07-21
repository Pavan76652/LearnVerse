import type {
  ContentBlockRecord,
  ContentBlockStatus,
  LessonSectionRecord,
  LessonSectionSummary,
  LessonSectionType,
} from '@learnverse/content-engine';
import type { CourseStatus } from './course-status.js';
import type { DifficultyLevel } from './course.js';

/**
 * CMS content architecture — the shared contract for the dynamic
 * content hierarchy used by the API, admin CMS, and (later) delivery:
 *
 *   Course → Module → Lesson → Section → Content Blocks
 *
 * Every lesson is composed of reusable, typed sections (hero, story,
 * quiz, …) defined in `@learnverse/content-engine`. Nothing here is
 * specific to any course; future courses reuse the same shapes.
 */

export type {
  LessonSectionType,
  LessonSectionRecord,
  LessonSectionSummary,
  SectionDefinition,
  SectionCategory,
  SectionSettings,
  SectionSettingsMap,
  CreateLessonSectionRequest,
  UpdateLessonSectionRequest,
  ReorderLessonSectionsRequest,
  HeroSectionSettings,
  ImageSectionSettings,
  StorySectionSettings,
  VisualSectionSettings,
  FlowchartSectionSettings,
  MindMapSectionSettings,
  TimelineSectionSettings,
  InteractiveDemoSectionSettings,
  PlaygroundSectionSettings,
  PracticeSectionSettings,
  QuizSectionSettings,
  SummarySectionSettings,
  XpRewardSectionSettings,
} from '@learnverse/content-engine';

export {
  LESSON_SECTION_TYPES,
  DEFAULT_LESSON_SECTION_ORDER,
  SECTION_REGISTRY,
  SECTION_DEFINITIONS,
  getSectionDefinition,
  isLessonSectionType,
  isBlockAllowedInSection,
  createDefaultSectionSettings,
  createSectionWithDefaults,
} from '@learnverse/content-engine';

// ---------------------------------------------------------------------------
// Content tree (authoring/outline view)
// ---------------------------------------------------------------------------

/** A lesson inside the content tree, with its section outline. */
export interface LessonContentNode {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  estimatedMinutes: number;
  publishStatus: 'draft' | 'published';
  sortOrder: number;
  /** Optional grouping level between module and lesson (persisted as Chapter). */
  chapterId: string | null;
  chapterTitle: string | null;
  sections: LessonSectionSummary[];
}

/** Flat admin listing row used by the Lesson Manager. */
export interface AdminLessonSummary {
  id: string;
  courseId: string;
  courseTitle: string;
  moduleId: string;
  moduleTitle: string;
  chapterId: string;
  chapterTitle: string;
  slug: string;
  title: string;
  summary: string | null;
  estimatedMinutes: number;
  publishStatus: 'draft' | 'published';
  sortOrder: number;
  sectionCount: number;
  updatedAt: string;
}

export interface AdminLessonListResult {
  items: AdminLessonSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** A module inside the content tree. */
export interface ModuleContentNode {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  lessons: LessonContentNode[];
}

/** Full course outline: modules → lessons → section summaries. */
export interface CourseContentTree {
  id: string;
  slug: string;
  title: string;
  status: CourseStatus;
  difficulty: DifficultyLevel | null;
  modules: ModuleContentNode[];
}

// ---------------------------------------------------------------------------
// Lesson document (delivery view)
// ---------------------------------------------------------------------------

/**
 * The fully-resolved lesson a client renders: ordered sections with their
 * content blocks. Consumers map `section.type` to a renderer via the
 * section registry — nothing about a specific course is hardcoded.
 */
export interface LessonDocument {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  estimatedMinutes: number;
  publishStatus: 'draft' | 'published';
  learningObjectives: string[];
  prerequisites: string[];
  courseId: string | null;
  moduleId: string | null;
  sections: LessonSectionRecord[];
}

/** Blocks not yet assigned to any section (legacy topic-based content). */
export interface UnsectionedContent {
  lessonId: string;
  blocks: ContentBlockRecord[];
}

// ---------------------------------------------------------------------------
// Section API result envelopes
// ---------------------------------------------------------------------------

export interface LessonSectionsResult {
  lessonId: string;
  sections: LessonSectionRecord[];
}

export interface SectionMutationResult {
  section: LessonSectionRecord;
}

/** Attach or move a content block into a section. */
export interface AssignBlockToSectionRequest {
  blockId: string;
  sectionId: string | null;
  sortOrder?: number;
}

export type { ContentBlockStatus };
