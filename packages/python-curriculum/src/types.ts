export type CurriculumAudienceLevel =
  | 'absolute_beginner'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'professional'
  | 'ai_engineer';

export type LessonDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface CurriculumAssessmentShell {
  title: string;
  description: string;
  /** Placeholder — content to be authored later */
  status: 'planned';
}

export interface CurriculumLessonComponents {
  miniQuiz: CurriculumAssessmentShell;
  assignment: CurriculumAssessmentShell;
  practiceQuestions: CurriculumAssessmentShell;
  miniProject: CurriculumAssessmentShell;
  interviewQuestions: CurriculumAssessmentShell;
  revisionNotes: CurriculumAssessmentShell;
  cheatSheet: CurriculumAssessmentShell;
  aiTutorSupport: {
    enabled: true;
    modes: string[];
    description: string;
  };
}

export interface CurriculumLesson {
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  difficulty: LessonDifficulty;
  audienceLevel: CurriculumAudienceLevel;
  learningObjectives: string[];
  prerequisites: string[];
  skillsGained: string[];
  topics: Array<{ title: string; description: string }>;
  components: CurriculumLessonComponents;
  contentStatus: 'metadata_only';
}

export interface CurriculumChapter {
  title: string;
  description: string;
  sortOrder: number;
  lessons: CurriculumLesson[];
}

export interface CurriculumModule {
  title: string;
  description: string;
  sortOrder: number;
  audienceLevel: CurriculumAudienceLevel;
  chapters: CurriculumChapter[];
}

export interface PythonCurriculum {
  version: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  courseDifficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  learningObjectives: string[];
  audiencePath: CurriculumAudienceLevel[];
  estimatedMinutes: number;
  totalLessons: number;
  totalModules: number;
  totalChapters: number;
  modules: CurriculumModule[];
  generatedAt: string;
}

export interface RawChapterDef {
  title: string;
  lessons: string[];
}

export interface RawModuleDef {
  title: string;
  description: string;
  audienceLevel: CurriculumAudienceLevel;
  chapters: RawChapterDef[];
}
