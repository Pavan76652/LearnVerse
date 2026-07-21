import type { PrismaClient } from '@prisma/client';
import type { PythonCurriculum } from '@learnverse/python-curriculum';
import { buildPython36Curriculum } from '@learnverse/python-curriculum';

export interface SeedStructureOptions {
  /** When true, only creates course/module/chapter/lesson/topic shells — no content blocks or assessments */
  structureOnly?: boolean;
}

export async function seedPythonComplete(
  prisma: PrismaClient,
  instructorId: string,
  categoryId: string,
  options: SeedStructureOptions = { structureOnly: true },
): Promise<{ courseId: string; moduleCount: number; lessonCount: number }> {
  const curriculum = buildPython36Curriculum();
  return seedCurriculumStructure(prisma, curriculum, instructorId, categoryId, options);
}

export async function seedCurriculumStructure(
  prisma: PrismaClient,
  curriculum: PythonCurriculum,
  instructorId: string,
  categoryId: string,
  options: SeedStructureOptions = { structureOnly: true },
): Promise<{ courseId: string; moduleCount: number; lessonCount: number }> {
  const landingTags = [
    'icon:python',
    'certificate:available',
    'skill:Python syntax & control flow',
    'skill:Data structures',
    'skill:Object-oriented design',
    'skill:Async & concurrency',
    'skill:Testing & architecture',
    'skill:Problem solving',
    'career:Software Engineer',
    'career:Backend Developer',
    'career:Data Analyst',
    'career:Automation Engineer',
    'career:AI / ML Engineer (foundation)',
    'prereq:No prior programming experience required',
    'prereq:A laptop and curiosity',
    'prereq:About 30–60 minutes per focused session',
    'mentorTitle:AI Mentor',
    'mentorBlurb:Get concise explanations, hints, and examples while you learn — without leaving the lesson.',
  ];
  const tags = [...new Set([...curriculum.tags, ...landingTags])];

  const course = await prisma.course.upsert({
    where: { slug: curriculum.slug },
    update: {
      title: curriculum.title,
      subtitle: curriculum.subtitle,
      description: curriculum.description,
      status: 'published',
      difficulty: curriculum.courseDifficulty,
      estimatedMinutes: curriculum.estimatedMinutes,
      tags,
      learningObjectives: curriculum.learningObjectives,
      categoryId,
      publishedAt: new Date(),
    },
    create: {
      slug: curriculum.slug,
      title: curriculum.title,
      subtitle: curriculum.subtitle,
      description: curriculum.description,
      status: 'published',
      difficulty: curriculum.courseDifficulty,
      estimatedMinutes: curriculum.estimatedMinutes,
      tags,
      learningObjectives: curriculum.learningObjectives,
      categoryId,
      createdById: instructorId,
      publishedAt: new Date(),
    },
  });

  let lessonCount = 0;

  for (const moduleDef of curriculum.modules) {
    let module = await prisma.courseModule.findFirst({
      where: { courseId: course.id, sortOrder: moduleDef.sortOrder },
    });
    if (!module) {
      module = await prisma.courseModule.create({
        data: {
          courseId: course.id,
          title: moduleDef.title,
          description: moduleDef.description,
          sortOrder: moduleDef.sortOrder,
        },
      });
    } else {
      await prisma.courseModule.update({
        where: { id: module.id },
        data: { title: moduleDef.title, description: moduleDef.description },
      });
    }

    for (const chapterDef of moduleDef.chapters) {
      let chapter = await prisma.chapter.findFirst({
        where: { moduleId: module.id, sortOrder: chapterDef.sortOrder },
      });
      if (!chapter) {
        chapter = await prisma.chapter.create({
          data: {
            moduleId: module.id,
            title: chapterDef.title,
            description: chapterDef.description,
            sortOrder: chapterDef.sortOrder,
          },
        });
      } else {
        await prisma.chapter.update({
          where: { id: chapter.id },
          data: { title: chapterDef.title, description: chapterDef.description },
        });
      }

      for (let lessonIndex = 0; lessonIndex < chapterDef.lessons.length; lessonIndex += 1) {
        const lessonDef = chapterDef.lessons[lessonIndex]!;
        const lesson = await prisma.lesson.upsert({
          where: { chapterId_slug: { chapterId: chapter.id, slug: lessonDef.slug } },
          update: {
            title: lessonDef.title,
            summary: lessonDef.summary,
            estimatedMinutes: lessonDef.estimatedMinutes,
            learningObjectives: lessonDef.learningObjectives,
            prerequisites: lessonDef.prerequisites,
            publishStatus: 'draft',
          },
          create: {
            chapterId: chapter.id,
            slug: lessonDef.slug,
            title: lessonDef.title,
            summary: lessonDef.summary,
            estimatedMinutes: lessonDef.estimatedMinutes,
            learningObjectives: lessonDef.learningObjectives,
            prerequisites: lessonDef.prerequisites,
            sortOrder: lessonIndex,
            publishStatus: 'draft',
            revisionEnabled: true,
          },
        });

        await seedTopicShells(prisma, lesson.id, lessonDef, options);
        lessonCount += 1;
      }
    }
  }

  return {
    courseId: course.id,
    moduleCount: curriculum.modules.length,
    lessonCount,
  };
}

async function seedTopicShells(
  prisma: PrismaClient,
  lessonId: string,
  lessonDef: PythonCurriculum['modules'][0]['chapters'][0]['lessons'][0],
  options: SeedStructureOptions,
): Promise<void> {
  const existingTopics = await prisma.topic.count({ where: { lessonId } });
  if (existingTopics > 0) return;

  for (let topicIndex = 0; topicIndex < lessonDef.topics.length; topicIndex += 1) {
    const topicDef = lessonDef.topics[topicIndex]!;
    await prisma.topic.create({
      data: {
        lessonId,
        title: topicDef.title,
        description: topicDef.description,
        sortOrder: topicIndex,
      },
    });
  }

  if (options.structureOnly) return;

  // Full assessment shells — only when content pipeline is ready
  const courseId = (
    await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { chapter: { select: { module: { select: { courseId: true } } } } },
    })
  )?.chapter.module.courseId;

  if (!courseId) return;

  await prisma.quiz.create({
    data: {
      lessonId,
      title: lessonDef.components.miniQuiz.title,
      passingScore: 70,
      maxAttempts: 3,
      sortOrder: 0,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId,
      lessonId,
      title: lessonDef.components.assignment.title,
      instructions: '[Content to be authored]',
      maxScore: 100,
    },
  });

  await prisma.miniProject.create({
    data: {
      courseId,
      lessonId,
      title: lessonDef.components.miniProject.title,
      brief: '[Content to be authored]',
      rubricJson: { status: 'planned' },
      maxScore: 100,
    },
  });
}

export async function seedPythonCompleteEnrollments(
  prisma: PrismaClient,
  courseId: string,
  userIds: string[],
): Promise<void> {
  for (const userId of userIds) {
    await prisma.courseEnrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { status: 'in_progress' },
      create: {
        userId,
        courseId,
        status: 'in_progress',
        progressPct: 0,
      },
    });
  }
}
