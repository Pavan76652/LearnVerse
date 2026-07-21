import type { CurriculumLesson, PythonCurriculum, RawModuleDef } from './types.js';
import { estimateMinutes, mapAudienceToDifficulty, slugify } from './utils.js';

function buildComponents(title: string) {
  return {
    miniQuiz: { title: `${title} — Mini Quiz`, description: 'Planned', status: 'planned' as const },
    assignment: { title: `${title} — Assignment`, description: 'Planned', status: 'planned' as const },
    practiceQuestions: { title: `${title} — Practice`, description: 'Planned', status: 'planned' as const },
    miniProject: { title: `${title} — Mini Project`, description: 'Planned', status: 'planned' as const },
    interviewQuestions: { title: `${title} — Interview`, description: 'Planned', status: 'planned' as const },
    revisionNotes: { title: `${title} — Revision`, description: 'Planned', status: 'planned' as const },
    cheatSheet: { title: `${title} — Cheat Sheet`, description: 'Planned', status: 'planned' as const },
    aiTutorSupport: {
      enabled: true as const,
      modes: ['chat', 'hint', 'step_by_step'],
      description: 'AI tutor support planned for this lesson.',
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
  let slug = slugify(`${moduleTitle}-${title}`);
  if (usedSlugs.has(slug)) slug = `${slug}-${lessonIndex + 1}`;
  usedSlugs.add(slug);

  const difficulty = mapAudienceToDifficulty(audienceLevel, lessonIndex, totalInModule);
  return {
    slug,
    title,
    summary: `Learn ${title.toLowerCase()} as part of the ${moduleTitle} module.`,
    estimatedMinutes: estimateMinutes(difficulty, lessonIndex),
    difficulty,
    audienceLevel,
    learningObjectives: [
      `Understand ${title}`,
      `Apply ${title.toLowerCase()} in Python programs`,
    ],
    prerequisites: lessonIndex === 0 ? [`Module: ${moduleTitle}`] : [`Prior lessons in ${chapterTitle}`],
    skillsGained: [`${moduleTitle} skills`, title],
    topics: [{ title: 'Main Topic', description: title }],
    components: buildComponents(title),
    contentStatus: 'metadata_only',
  };
}

export function buildCurriculumFromModules(input: {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  courseDifficulty: PythonCurriculum['courseDifficulty'];
  learningObjectives: string[];
  audiencePath: PythonCurriculum['audiencePath'];
  modules: RawModuleDef[];
}): PythonCurriculum {
  const usedSlugs = new Set<string>();
  const modules = input.modules.map((moduleDef, moduleIndex) => {
    let lessonCounter = 0;
    const totalInModule = moduleDef.chapters.reduce((s, c) => s + c.lessons.length, 0);
    return {
      title: moduleDef.title,
      description: moduleDef.description,
      sortOrder: moduleIndex,
      audienceLevel: moduleDef.audienceLevel,
      chapters: moduleDef.chapters.map((chapterDef, chapterIndex) => ({
        title: chapterDef.title,
        description: `${chapterDef.title} — ${moduleDef.title}`,
        sortOrder: chapterIndex,
        lessons: chapterDef.lessons.map((lessonTitle) => {
          const lesson = buildLesson(
            lessonTitle,
            moduleDef.title,
            chapterDef.title,
            moduleDef.audienceLevel,
            lessonCounter,
            totalInModule,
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
  const estimatedMinutes = modules.reduce(
    (sum, m) =>
      sum + m.chapters.reduce((cs, c) => cs + c.lessons.reduce((ls, l) => ls + l.estimatedMinutes, 0), 0),
    0,
  );

  return {
    version: '2.0.0',
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    tags: input.tags,
    courseDifficulty: input.courseDifficulty,
    learningObjectives: input.learningObjectives,
    audiencePath: input.audiencePath,
    estimatedMinutes,
    totalLessons,
    totalModules: modules.length,
    totalChapters: modules.reduce((s, m) => s + m.chapters.length, 0),
    modules,
    generatedAt: new Date().toISOString(),
  };
}
