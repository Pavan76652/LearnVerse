import type {
  CurriculumLesson,
  CurriculumLessonComponents,
  PythonCurriculum,
  RawModuleDef,
} from './types.js';
import { estimateMinutes, mapAudienceToDifficulty, slugify } from './utils.js';
import { PYTHON_MODULES } from './modules-data.js';

function buildComponents(title: string): CurriculumLessonComponents {
  return {
    miniQuiz: {
      title: `${title} — Mini Quiz`,
      description: '5–10 questions to validate core concepts from this lesson.',
      status: 'planned',
    },
    assignment: {
      title: `${title} — Assignment`,
      description: 'Guided exercise applying lesson concepts in a realistic scenario.',
      status: 'planned',
    },
    practiceQuestions: {
      title: `${title} — Practice Questions`,
      description: '10+ progressive practice problems with varying difficulty.',
      status: 'planned',
    },
    miniProject: {
      title: `${title} — Mini Project`,
      description: 'Small hands-on project consolidating skills from this lesson.',
      status: 'planned',
    },
    interviewQuestions: {
      title: `${title} — Interview Questions`,
      description: 'Common technical interview questions related to this topic.',
      status: 'planned',
    },
    revisionNotes: {
      title: `${title} — Revision Notes`,
      description: 'Concise summary notes for quick review before assessments.',
      status: 'planned',
    },
    cheatSheet: {
      title: `${title} — Cheat Sheet`,
      description: 'One-page reference with syntax, patterns, and gotchas.',
      status: 'planned',
    },
    aiTutorSupport: {
      enabled: true,
      modes: ['chat', 'hint', 'step_by_step', 'code_review', 'interview_prep', 'debug'],
      description: 'AI tutor available for explanations, hints, code review, and interview prep.',
    },
  };
}

function buildLesson(
  title: string,
  moduleTitle: string,
  chapterTitle: string,
  audienceLevel: RawModuleDef['audienceLevel'],
  lessonIndex: number,
  totalInModule: number,
  usedSlugs: Set<string>,
): CurriculumLesson {
  let slug = slugify(title);
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${lessonIndex + 1}`;
  }
  usedSlugs.add(slug);

  const difficulty = mapAudienceToDifficulty(audienceLevel, lessonIndex, totalInModule);
  const prerequisites: string[] = [];
  if (lessonIndex > 0) {
    prerequisites.push(`Previous lessons in "${chapterTitle}"`);
  }
  if (lessonIndex === 0 && moduleTitle !== 'Getting Started with Python') {
    prerequisites.push('Completion of prior modules or equivalent Python knowledge');
  }

  return {
    slug,
    title,
    summary: `Master ${title.toLowerCase()} through structured learning, practice, and assessment.`,
    estimatedMinutes: estimateMinutes(difficulty, lessonIndex),
    difficulty,
    audienceLevel,
    learningObjectives: [
      `Understand the core concepts of ${title}`,
      `Apply ${title.toLowerCase()} in practical Python programs`,
      `Identify common mistakes and best practices for ${title.toLowerCase()}`,
      `Solve practice problems and mini-project tasks related to ${title.toLowerCase()}`,
    ],
    prerequisites,
    skillsGained: [
      `${title} fundamentals`,
      'Problem-solving with Python',
      'Reading and writing idiomatic code',
      'Debugging and testing related code',
    ],
    topics: [
      { title: 'Core Concepts', description: `Theory and syntax for ${title}` },
      { title: 'Hands-On Practice', description: 'Interactive examples and code execution' },
      { title: 'Assessment & Review', description: 'Quiz, assignment, and revision materials' },
    ],
    components: buildComponents(title),
    contentStatus: 'metadata_only',
  };
}

export function buildPythonCurriculum(): PythonCurriculum {
  const usedSlugs = new Set<string>();
  const modules = PYTHON_MODULES.map((moduleDef, moduleIndex) => {
    let lessonCounter = 0;
    const totalLessonsInModule = moduleDef.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);

    return {
      title: moduleDef.title,
      description: moduleDef.description,
      sortOrder: moduleIndex,
      audienceLevel: moduleDef.audienceLevel,
      chapters: moduleDef.chapters.map((chapterDef, chapterIndex) => ({
        title: chapterDef.title,
        description: `${chapterDef.title} — part of ${moduleDef.title}`,
        sortOrder: chapterIndex,
        lessons: chapterDef.lessons.map((lessonTitle) => {
          const lesson = buildLesson(
            lessonTitle,
            moduleDef.title,
            chapterDef.title,
            moduleDef.audienceLevel,
            lessonCounter,
            totalLessonsInModule,
            usedSlugs,
          );
          lessonCounter += 1;
          return lesson;
        }),
      })),
    };
  });

  const totalLessons = modules.reduce(
    (sum, m) => sum + m.chapters.reduce((cs, c) => cs + c.lessons.length, 0),
    0,
  );
  const totalChapters = modules.reduce((sum, m) => sum + m.chapters.length, 0);
  const estimatedMinutes = modules.reduce(
    (sum, m) =>
      sum + m.chapters.reduce((cs, c) => cs + c.lessons.reduce((ls, l) => ls + l.estimatedMinutes, 0), 0),
    0,
  );

  return {
    version: '1.0.0',
    slug: 'python-mastery',
    title: 'Python Mastery: Zero to AI Engineer',
    subtitle: 'The complete Python curriculum — 250+ structured lessons',
    description:
      'A comprehensive, production-grade Python curriculum covering every topic from absolute beginner fundamentals through professional development and AI engineering. Structured as Course → Modules → Chapters → Lessons → Topics with full assessment scaffolding.',
    tags: [
      'python',
      'programming',
      'beginner',
      'intermediate',
      'advanced',
      'professional',
      'ai-engineer',
      'data-science',
      'web-development',
      'machine-learning',
    ],
    courseDifficulty: 'beginner',
    learningObjectives: [
      'Write production-quality Python from absolute beginner to AI engineer level',
      'Master Python syntax, OOP, functional programming, and advanced language features',
      'Build web apps, APIs, data pipelines, and ML systems with Python',
      'Pass technical interviews with confidence across all Python domains',
      'Deploy, test, debug, and optimize Python applications at scale',
    ],
    audiencePath: [
      'absolute_beginner',
      'beginner',
      'intermediate',
      'advanced',
      'professional',
      'ai_engineer',
    ],
    estimatedMinutes,
    totalLessons,
    totalModules: modules.length,
    totalChapters,
    modules,
    generatedAt: new Date().toISOString(),
  };
}
