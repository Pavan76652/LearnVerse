import type { ContentBlockType } from '@learnverse/content-engine';
import type { CourseStatus } from './course.js';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type LessonPublishStatus = 'draft' | 'published';

export type {
  ContentBlockType as CmsBlockType,
  ContentBlockRecord as EngineContentBlockRecord,
  ContentBlockStatus,
  BlockDefinition as CmsBlockDefinition,
} from '@learnverse/content-engine';

export { BLOCK_DEFINITIONS as CMS_BLOCK_DEFINITIONS, CONTENT_BLOCK_TYPES } from '@learnverse/content-engine';

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateTemplateItem {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  templateJson: unknown | null;
  minCompletionPct: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestionItem {
  id: string;
  quizId: string;
  prompt: string;
  explanation: string | null;
  sortOrder: number;
  options: QuizOptionItem[];
}

export interface QuizOptionItem {
  id: string;
  questionId: string;
  text: string;
  isCorrect: boolean;
  sortOrder: number;
}

export interface CmsContentBlock {
  id: string;
  topicId: string;
  blockKey: string | null;
  type: ContentBlockType;
  title: string | null;
  content: string | null;
  contentJson: unknown | null;
  assetUrl: string | null;
  metadata: unknown | null;
  sortOrder: number;
}

export interface CmsTopic {
  id: string;
  lessonId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  contentBlocks: CmsContentBlock[];
}

export interface CmsLesson {
  id: string;
  chapterId: string;
  slug: string;
  title: string;
  summary: string | null;
  estimatedMinutes: number;
  revisionEnabled: boolean;
  publishStatus: LessonPublishStatus;
  publishedAt: string | null;
  learningObjectives: string[];
  prerequisites: string[];
  sortOrder: number;
  topics: CmsTopic[];
  quizzes: Array<{
    id: string;
    title: string;
    passingScore: number;
    maxAttempts: number;
    timeLimitSeconds: number | null;
    sortOrder: number;
    questions: QuizQuestionItem[];
  }>;
}

export interface CmsCourseWorkspace {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  coverImageUrl: string | null;
  status: CourseStatus;
  estimatedMinutes: number;
  difficulty: DifficultyLevel | null;
  tags: string[];
  learningObjectives: string[];
  categoryId: string | null;
  category: CategoryItem | null;
  publishedAt: string | null;
  prerequisiteCourseIds: string[];
  modules: Array<{
    id: string;
    title: string;
    description: string | null;
    sortOrder: number;
    chapters: Array<{
      id: string;
      title: string;
      description: string | null;
      sortOrder: number;
      lessons: Array<{
        id: string;
        chapterId: string;
        slug: string;
        title: string;
        summary: string | null;
        estimatedMinutes: number;
        publishStatus: LessonPublishStatus;
        sortOrder: number;
        sections: Array<{
          id: string;
          lessonId: string;
          type: import('@learnverse/content-engine').LessonSectionType;
          title: string | null;
          status: import('@learnverse/content-engine').ContentBlockStatus;
          sortOrder: number;
          blockCount: number;
        }>;
      }>;
    }>;
  }>;
  assignments: unknown[];
  miniProjects: unknown[];
  capstoneProjects: unknown[];
  flashcardSets: unknown[];
  certificateTemplates: CertificateTemplateItem[];
}

export interface LessonBuilderPayload {
  courseId: string;
  lesson: CmsLesson;
  autosave: { payloadJson: unknown; updatedAt: string | Date } | null;
}

export interface LessonVersionItem {
  id: string;
  lessonId: string;
  version: number;
  label: string | null;
  createdById: string;
  createdAt: string;
}

export interface CmsSearchResult {
  courses: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    tags: string[];
  }>;
  lessons: Array<{
    id: string;
    title: string;
    courseId: string;
    courseTitle: string;
    publishStatus: LessonPublishStatus;
  }>;
}

export interface ReorderItem {
  id: string;
  sortOrder: number;
}

export interface SaveLessonBlocksRequest {
  topicId: string;
  blocks: Array<{
    id?: string;
    type: ContentBlockType;
    blockKey?: string | null;
    title?: string | null;
    content?: string | null;
    contentJson?: unknown | null;
    assetUrl?: string | null;
    metadata?: unknown | null;
    sortOrder: number;
  }>;
}

export interface LessonAutosaveRequest {
  payloadJson: unknown;
}

export interface CreateCategoryRequest {
  slug: string;
  name: string;
  description?: string;
  parentId?: string;
}

export interface CreateCertificateRequest {
  title: string;
  description?: string;
  templateJson?: unknown;
  minCompletionPct?: number;
  isActive?: boolean;
}

export interface CreateQuizQuestionRequest {
  prompt: string;
  explanation?: string;
  sortOrder?: number;
  options?: Array<{ text: string; isCorrect?: boolean; sortOrder?: number }>;
}

export interface UpdateCmsCourseRequest {
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  coverImageUrl?: string | null;
  status?: CourseStatus;
  estimatedMinutes?: number;
  difficulty?: DifficultyLevel | null;
  tags?: string[];
  learningObjectives?: string[];
  categoryId?: string | null;
  prerequisiteCourseIds?: string[];
}
