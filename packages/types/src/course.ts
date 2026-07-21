import type { CourseStatus } from './course-status.js';

export type { CourseStatus } from './course-status.js';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type SubmissionStatus = 'pending' | 'submitted' | 'graded' | 'returned';
export type ContentBlockType =
  | 'markdown'
  | 'rich_text'
  | 'image'
  | 'video'
  | 'animation'
  | 'interactive_diagram'
  | 'flowchart'
  | 'code_editor'
  | 'ai_tutor'
  | 'heading'
  | 'paragraph'
  | 'code'
  | 'callout'
  | 'cheat_sheet'
  | 'quiz'
  | 'assignment'
  | 'project'
  | 'flashcards'
  | 'interview_questions'
  | 'notes'
  | 'playground';

export type LessonBlockKey =
  | 'Introduction'
  | 'LearningObjectives'
  | 'Prerequisites'
  | 'RealWorldStory'
  | 'RealWorldExample'
  | 'AnimatedExplanation'
  | 'VisualFlowchart'
  | 'ConceptDiagram'
  | 'MindMap'
  | 'MemoryTrick'
  | 'SyntaxExplanation'
  | 'InteractiveExamples'
  | 'CodeExecution'
  | 'CodeVisualizer'
  | 'PracticeProblems'
  | 'Quiz'
  | 'Assignment'
  | 'MiniProject'
  | 'CapstoneProject'
  | 'InterviewQuestions'
  | 'CheatSheet'
  | 'Flashcards'
  | 'RevisionNotes'
  | 'Summary'
  | 'AiTutor'
  | 'Discussion'
  | 'Resources'
  | 'NextLesson';

export interface CourseSummary {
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
  /** Planned public release for Coming Soon courses. */
  estimatedReleaseAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Course summary enriched for the student catalog (Available + Coming Soon). */
export interface CatalogCourseSummary extends CourseSummary {
  lessonCount: number;
  /** Estimated XP a learner can earn by completing the course. */
  xpReward: number;
  categorySlug: string | null;
  categoryName: string | null;
}

/** Course summary enriched for the admin management grid. */
export interface AdminCourseSummary extends CourseSummary {
  lessonCount: number;
  enrollmentCount: number;
}

export interface CourseModuleItem {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
}

export interface ChapterItem {
  id: string;
  moduleId: string;
  title: string;
  description: string | null;
  sortOrder: number;
}

export interface LessonItem {
  id: string;
  chapterId: string;
  slug: string;
  title: string;
  summary: string | null;
  estimatedMinutes: number;
  revisionEnabled: boolean;
  sortOrder: number;
}

export interface TopicItem {
  id: string;
  lessonId: string;
  title: string;
  description: string | null;
  sortOrder: number;
}

export interface LessonContentBlockItem {
  id: string;
  topicId: string;
  blockKey: LessonBlockKey | null;
  type: ContentBlockType;
  title: string | null;
  content: string | null;
  contentJson: unknown | null;
  assetUrl: string | null;
  metadata: unknown | null;
  sortOrder: number;
}

export interface QuizSummary {
  id: string;
  lessonId: string;
  title: string;
  passingScore: number;
  maxAttempts: number;
  timeLimitSeconds: number | null;
  sortOrder: number;
}

export interface AssignmentSummary {
  id: string;
  courseId: string;
  lessonId: string | null;
  title: string;
  dueAt: string | null;
  maxScore: number;
}

export interface ProjectSummary {
  id: string;
  courseId: string;
  lessonId: string | null;
  title: string;
  maxScore: number;
}

export interface EnrollmentSummary {
  id: string;
  userId: string;
  courseId: string;
  status: ProgressStatus;
  progressPct: number;
  completedAt: string | null;
  startedAt: string;
  updatedAt: string;
}

export interface LessonProgressSummary {
  id: string;
  userId: string;
  lessonId: string;
  status: ProgressStatus;
  completionPct: number;
  timeSpentSeconds: number;
  completedAt: string | null;
  lastVisitedAt: string | null;
}

export interface CourseLearnerStats {
  enrolledCourses: number;
  completedCourses: number;
  completedLessons: number;
  totalTimeSpentSeconds: number;
  averageQuizScore: number;
  averageAssignmentScore: number;
}

export interface CreateCourseRequest {
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  coverImageUrl?: string;
  estimatedMinutes?: number;
  difficulty?: DifficultyLevel;
  tags?: string[];
}

export interface UpdateCourseRequest {
  slug?: string;
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  coverImageUrl?: string | null;
  status?: CourseStatus;
  estimatedMinutes?: number;
  difficulty?: string | null;
  tags?: string[];
}

export interface CreateModuleRequest {
  courseId: string;
  title: string;
  description?: string;
  sortOrder?: number;
}

export interface CreateChapterRequest {
  moduleId: string;
  title: string;
  description?: string;
  sortOrder?: number;
}

export interface CreateLessonRequest {
  chapterId: string;
  slug: string;
  title: string;
  summary?: string;
  estimatedMinutes?: number;
  revisionEnabled?: boolean;
  sortOrder?: number;
}

/** Optional CMS marketing payload for the public course landing page.
 * Prefer encoding via course tags with prefixes (`skill:`, `career:`, `prereq:`, `icon:`, …)
 * so any course can ship landing content without schema changes.
 */
export interface CourseLandingExtras {
  /** Skills chips (falls back to learningObjectives when omitted). */
  skills?: string[];
  /** Career outcome labels. */
  careers?: string[];
  /** Human-readable prerequisites (in addition to prerequisite courses). */
  prerequisiteNotes?: string[];
  /** Brand icon key resolved by the client (e.g. "python"). */
  iconKey?: string;
  mentorTitle?: string;
  mentorBlurb?: string;
}

export interface CourseLandingModule {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  lessonCount: number;
  estimatedMinutes: number;
}

export interface CourseLandingProject {
  id: string;
  title: string;
  brief: string;
  kind: 'mini' | 'capstone';
}

export interface CourseLandingPrerequisite {
  id: string;
  slug: string;
  title: string;
}

export interface CourseLandingMentor {
  id: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  title: string;
  blurb: string | null;
}

/** Public, CMS-driven course landing document — works for every future course. */
export interface CourseLandingDetail {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  coverImageUrl: string | null;
  difficulty: DifficultyLevel | null;
  estimatedMinutes: number;
  tags: string[];
  learningObjectives: string[];
  skills: string[];
  careers: string[];
  prerequisiteNotes: string[];
  iconKey: string | null;
  lessonCount: number;
  moduleCount: number;
  xpReward: number;
  certificateAvailable: boolean;
  categoryName: string | null;
  categorySlug: string | null;
  modules: CourseLandingModule[];
  projects: CourseLandingProject[];
  prerequisites: CourseLandingPrerequisite[];
  mentor: CourseLandingMentor | null;
  firstLessonId: string | null;
}


