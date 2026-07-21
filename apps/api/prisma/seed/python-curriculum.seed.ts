import type { PrismaClient } from '@prisma/client';
import type { PythonCurriculum } from '@learnverse/python-curriculum';
import { buildPythonCurriculum } from '@learnverse/python-curriculum';

const PLACEHOLDER_CONTENT = '[Content to be authored]';

const BLOCK_SHELLS: Array<{
  blockKey: string;
  type: string;
  title: string;
}> = [
  { blockKey: 'LearningObjectives', type: 'learning_objectives', title: 'Learning Objectives' },
  { blockKey: 'Prerequisites', type: 'prerequisites', title: 'Prerequisites' },
  { blockKey: 'PracticeProblems', type: 'assignment', title: 'Practice Questions' },
  { blockKey: 'Quiz', type: 'quiz', title: 'Mini Quiz' },
  { blockKey: 'Assignment', type: 'assignment', title: 'Assignment' },
  { blockKey: 'MiniProject', type: 'mini_project', title: 'Mini Project' },
  { blockKey: 'InterviewQuestions', type: 'interview_questions', title: 'Interview Questions' },
  { blockKey: 'RevisionNotes', type: 'paragraph', title: 'Revision Notes' },
  { blockKey: 'CheatSheet', type: 'cheat_sheet', title: 'Cheat Sheet' },
  { blockKey: 'AiTutor', type: 'ai_tutor', title: 'AI Tutor Support' },
];

export async function seedPythonCurriculum(
  prisma: PrismaClient,
  instructorId: string,
  categoryId: string,
): Promise<{ courseId: string; lessonCount: number }> {
  const curriculum = buildPythonCurriculum();
  return seedFromCurriculum(prisma, curriculum, instructorId, categoryId);
}

export async function seedFromCurriculum(
  prisma: PrismaClient,
  curriculum: PythonCurriculum,
  instructorId: string,
  categoryId: string,
): Promise<{ courseId: string; lessonCount: number }> {
  // Architecture kept; V1 publishes only python-complete. Admin can publish later.
  const course = await prisma.course.upsert({
    where: { slug: curriculum.slug },
    update: {
      title: curriculum.title,
      subtitle: curriculum.subtitle,
      description: curriculum.description,
      status: 'coming_soon',
      difficulty: curriculum.courseDifficulty,
      estimatedMinutes: curriculum.estimatedMinutes,
      tags: curriculum.tags,
      learningObjectives: curriculum.learningObjectives,
      categoryId,
      publishedAt: null,
      estimatedReleaseAt: new Date(Date.UTC(2026, 11, 1)),
    },
    create: {
      slug: curriculum.slug,
      title: curriculum.title,
      subtitle: curriculum.subtitle,
      description: curriculum.description,
      status: 'coming_soon',
      difficulty: curriculum.courseDifficulty,
      estimatedMinutes: curriculum.estimatedMinutes,
      tags: curriculum.tags,
      learningObjectives: curriculum.learningObjectives,
      categoryId,
      createdById: instructorId,
      publishedAt: null,
      estimatedReleaseAt: new Date(Date.UTC(2026, 11, 1)),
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

        await seedLessonStructure(prisma, lesson.id, course.id, lessonDef);
        lessonCount += 1;
      }
    }
  }

  return { courseId: course.id, lessonCount };
}

async function seedLessonStructure(
  prisma: PrismaClient,
  lessonId: string,
  courseId: string,
  lessonDef: PythonCurriculum['modules'][0]['chapters'][0]['lessons'][0],
): Promise<void> {
  const existingTopics = await prisma.topic.count({ where: { lessonId } });
  if (existingTopics > 0) return;

  const existingQuiz = await prisma.quiz.count({ where: { lessonId } });
  const existingAssignment = await prisma.assignment.count({ where: { lessonId } });
  const existingProject = await prisma.miniProject.count({ where: { lessonId } });

  for (let topicIndex = 0; topicIndex < lessonDef.topics.length; topicIndex += 1) {
    const topicDef = lessonDef.topics[topicIndex]!;
    const topic = await prisma.topic.create({
      data: {
        lessonId,
        title: topicDef.title,
        description: topicDef.description,
        sortOrder: topicIndex,
      },
    });

    if (topicIndex === 0) {
      await prisma.lessonContentBlock.createMany({
        data: BLOCK_SHELLS.map((shell, blockIndex) => ({
          topicId: topic.id,
          blockKey: shell.blockKey,
          type: shell.type,
          title: shell.title,
          content: PLACEHOLDER_CONTENT,
          status: 'draft',
          sortOrder: blockIndex,
          metadata: {
            contentStatus: 'metadata_only',
            difficulty: lessonDef.difficulty,
            audienceLevel: lessonDef.audienceLevel,
            skillsGained: lessonDef.skillsGained,
          },
        })),
      });
    }
  }

  if (existingQuiz === 0) {
    await prisma.quiz.create({
      data: {
        lessonId,
        title: lessonDef.components.miniQuiz.title,
        passingScore: 70,
        maxAttempts: 3,
        sortOrder: 0,
      },
    });
  }

  if (existingAssignment === 0) {
    await prisma.assignment.create({
      data: {
        courseId,
        lessonId,
        title: lessonDef.components.assignment.title,
        instructions: PLACEHOLDER_CONTENT,
        maxScore: 100,
      },
    });
  }

  if (existingProject === 0) {
    await prisma.miniProject.create({
      data: {
        courseId,
        lessonId,
        title: lessonDef.components.miniProject.title,
        brief: PLACEHOLDER_CONTENT,
        rubricJson: { status: 'planned', criteria: [] },
        maxScore: 100,
      },
    });
  }
}
