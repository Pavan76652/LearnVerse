import { config } from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

import { PrismaClient, type Prisma, type UserRole } from '@prisma/client';
import bcrypt from 'bcrypt';
import {
  calculateLevel,
  dailyPeriodKey,
  monthlyPeriodKey,
  weeklyPeriodKey,
} from '@learnverse/utils';
import { seedPythonCurriculum } from './seed/python-curriculum.seed.js';
import {
  seedPythonComplete,
  seedPythonCompleteEnrollments,
} from './seed/python-complete.seed.js';
import { applyPythonTemplatesSeed } from './seed/apply-python-templates.seed.js';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Demo1234!';

const DEFAULT_ACHIEVEMENTS = [
  {
    code: 'first_lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: 'book',
    category: 'learning',
    xpReward: 25,
    coinReward: 10,
    criteria: { type: 'lessons_completed', threshold: 1 },
    sortOrder: 1,
  },
  {
    code: 'lesson_streak_3',
    title: 'On a Roll',
    description: 'Maintain a 3-day learning streak',
    icon: 'flame',
    category: 'streak',
    xpReward: 50,
    coinReward: 15,
    criteria: { type: 'streak_days', threshold: 3 },
    sortOrder: 2,
  },
  {
    code: 'lesson_streak_7',
    title: 'Week Warrior',
    description: 'Maintain a 7-day learning streak',
    icon: 'flame',
    category: 'streak',
    xpReward: 100,
    coinReward: 30,
    criteria: { type: 'streak_days', threshold: 7 },
    sortOrder: 3,
  },
  {
    code: 'courses_1',
    title: 'Course Graduate',
    description: 'Complete your first course',
    icon: 'graduation-cap',
    category: 'milestone',
    xpReward: 150,
    coinReward: 50,
    criteria: { type: 'courses_completed', threshold: 1 },
    sortOrder: 4,
  },
  {
    code: 'quiz_master',
    title: 'Quiz Master',
    description: 'Score 90% or higher on a quiz',
    icon: 'brain',
    category: 'assessment',
    xpReward: 75,
    coinReward: 20,
    criteria: { type: 'quiz_score', threshold: 90 },
    sortOrder: 5,
  },
  {
    code: 'lessons_10',
    title: 'Dedicated Learner',
    description: 'Complete 10 lessons',
    icon: 'star',
    category: 'learning',
    xpReward: 100,
    coinReward: 25,
    criteria: { type: 'lessons_completed', threshold: 10 },
    sortOrder: 6,
  },
] as const;

const DEFAULT_BADGES = [
  { code: 'bronze_learner', title: 'Bronze Learner', description: 'Reach level 2', icon: 'badge', tier: 'bronze', sortOrder: 1 },
  { code: 'silver_learner', title: 'Silver Learner', description: 'Reach level 5', icon: 'badge', tier: 'silver', sortOrder: 2 },
  { code: 'gold_learner', title: 'Gold Learner', description: 'Reach level 10', icon: 'badge', tier: 'gold', sortOrder: 3 },
] as const;

async function seedCatalog() {
  for (const item of DEFAULT_ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { code: item.code },
      update: {},
      create: {
        ...item,
        criteria: item.criteria as Prisma.InputJsonValue,
      },
    });
  }
  for (const item of DEFAULT_BADGES) {
    await prisma.badge.upsert({ where: { code: item.code }, update: {}, create: item });
  }
}

async function upsertUser(input: {
  email: string;
  displayName: string;
  username: string;
  role: UserRole;
  passwordHash: string;
  profile?: {
    xpTotal: number;
    coinsTotal: number;
    streakCurrent: number;
    streakLongest: number;
    lessonsCompleted: number;
    coursesCompleted: number;
    totalStudyMinutes: number;
  };
}) {
  const level = calculateLevel(input.profile?.xpTotal ?? 0);
  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      displayName: input.displayName,
      role: input.role,
      emailVerified: true,
      passwordHash: input.passwordHash,
      profile: {
        upsert: {
          create: {
            xpTotal: input.profile?.xpTotal ?? 0,
            coinsTotal: input.profile?.coinsTotal ?? 0,
            level,
            streakCurrent: input.profile?.streakCurrent ?? 0,
            streakLongest: input.profile?.streakLongest ?? 0,
            lessonsCompleted: input.profile?.lessonsCompleted ?? 0,
            coursesCompleted: input.profile?.coursesCompleted ?? 0,
            totalStudyMinutes: input.profile?.totalStudyMinutes ?? 0,
            lastActiveDate: new Date(),
          },
          update: {
            xpTotal: input.profile?.xpTotal ?? 0,
            coinsTotal: input.profile?.coinsTotal ?? 0,
            level,
            streakCurrent: input.profile?.streakCurrent ?? 0,
            streakLongest: input.profile?.streakLongest ?? 0,
            lessonsCompleted: input.profile?.lessonsCompleted ?? 0,
            coursesCompleted: input.profile?.coursesCompleted ?? 0,
            totalStudyMinutes: input.profile?.totalStudyMinutes ?? 0,
            lastActiveDate: new Date(),
          },
        },
      },
    },
    create: {
      email: input.email,
      displayName: input.displayName,
      username: input.username,
      role: input.role,
      emailVerified: true,
      passwordHash: input.passwordHash,
      profile: {
        create: {
          xpTotal: input.profile?.xpTotal ?? 0,
          coinsTotal: input.profile?.coinsTotal ?? 0,
          level,
          streakCurrent: input.profile?.streakCurrent ?? 0,
          streakLongest: input.profile?.streakLongest ?? 0,
          lessonsCompleted: input.profile?.lessonsCompleted ?? 0,
          coursesCompleted: input.profile?.coursesCompleted ?? 0,
          totalStudyMinutes: input.profile?.totalStudyMinutes ?? 0,
          lastActiveDate: new Date(),
        },
      },
    },
  });
}

async function main() {
  console.log('🌱 Seeding Learnverse demo data...');

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await seedCatalog();

  const admin = await upsertUser({
    email: 'admin@learnverse.app',
    displayName: 'Pavan Admin',
    username: 'pavan_admin',
    role: 'admin',
    passwordHash,
    profile: { xpTotal: 500, coinsTotal: 120, streakCurrent: 5, streakLongest: 12, lessonsCompleted: 8, coursesCompleted: 1, totalStudyMinutes: 240 },
  });

  const student = await upsertUser({
    email: 'student@learnverse.app',
    displayName: 'Alex Rivera',
    username: 'alex_learner',
    role: 'student',
    passwordHash,
    profile: { xpTotal: 1840, coinsTotal: 340, streakCurrent: 7, streakLongest: 14, lessonsCompleted: 12, coursesCompleted: 1, totalStudyMinutes: 520 },
  });

  const instructor = await upsertUser({
    email: 'instructor@learnverse.app',
    displayName: 'Dr. Meera Patel',
    username: 'meera_instructor',
    role: 'instructor',
    passwordHash,
    profile: { xpTotal: 3200, coinsTotal: 890, streakCurrent: 21, streakLongest: 45, lessonsCompleted: 48, coursesCompleted: 4, totalStudyMinutes: 1800 },
  });

  const leaderboardUsers = await Promise.all(
    [
      { email: 'priya@learnverse.app', name: 'Priya Sharma', xp: 4200, coins: 980 },
      { email: 'jordan@learnverse.app', name: 'Jordan Lee', xp: 3650, coins: 720 },
      { email: 'sam@learnverse.app', name: 'Sam Okonkwo', xp: 2980, coins: 610 },
      { email: 'nina@learnverse.app', name: 'Nina Chen', xp: 2100, coins: 450 },
    ].map((u) =>
      upsertUser({
        email: u.email,
        displayName: u.name,
        username: u.email.split('@')[0]!,
        role: 'student',
        passwordHash,
        profile: {
          xpTotal: u.xp,
          coinsTotal: u.coins,
          streakCurrent: 3,
          streakLongest: 10,
          lessonsCompleted: 15,
          coursesCompleted: 2,
          totalStudyMinutes: 600,
        },
      }),
    ),
  );

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'programming' },
      update: {},
      create: { slug: 'programming', name: 'Programming', description: 'Software development and computer science' },
    }),
    prisma.category.upsert({
      where: { slug: 'data-science' },
      update: {},
      create: { slug: 'data-science', name: 'Data Science', description: 'ML, analytics, and data engineering' },
    }),
    prisma.category.upsert({
      where: { slug: 'web-development' },
      update: {},
      create: { slug: 'web-development', name: 'Web Development', description: 'Frontend, backend, and full-stack' },
    }),
  ]);

  // V1: only python-complete is published (seeded below). These keep future architecture ready.
  const courseDefs = [
    {
      slug: 'python-foundations',
      title: 'Python Foundations',
      subtitle: 'From zero to confident coder',
      description: 'Master Python syntax, data structures, and problem-solving with interactive lessons, quizzes, and a capstone project.',
      difficulty: 'beginner' as const,
      estimatedMinutes: 480,
      tags: ['python', 'beginner', 'programming'],
      categoryId: categories[0]!.id,
      objectives: ['Write clean Python programs', 'Use lists, dicts, and functions', 'Debug with confidence'],
      // Superseded by python-complete — keep as draft shell for admin, not student-visible.
      status: 'draft' as const,
      estimatedReleaseAt: null as Date | null,
    },
    {
      slug: 'react-modern-ui',
      title: 'React & Modern UI',
      subtitle: 'Build beautiful interfaces',
      description: 'Learn React 19, hooks, state management, and design-system patterns used in production apps.',
      difficulty: 'intermediate' as const,
      estimatedMinutes: 600,
      tags: ['react', 'typescript', 'frontend'],
      categoryId: categories[2]!.id,
      objectives: ['Build component-driven UIs', 'Manage async data with React Query', 'Ship accessible interfaces'],
      status: 'coming_soon' as const,
      estimatedReleaseAt: new Date(Date.UTC(2026, 8, 1)),
    },
    {
      slug: 'machine-learning-essentials',
      title: 'Machine Learning Essentials',
      subtitle: 'Theory meets practice',
      description: 'Explore supervised learning, model evaluation, and deployment with visual explanations and hands-on labs.',
      difficulty: 'advanced' as const,
      estimatedMinutes: 720,
      tags: ['ml', 'python', 'data-science'],
      categoryId: categories[1]!.id,
      objectives: ['Train classification models', 'Evaluate with precision/recall', 'Deploy a simple ML API'],
      status: 'coming_soon' as const,
      estimatedReleaseAt: new Date(Date.UTC(2026, 9, 1)),
    },
    {
      slug: 'fullstack-typescript',
      title: 'Full-Stack TypeScript',
      subtitle: 'End-to-end web apps',
      description: 'Connect React frontends to Node APIs with Prisma, authentication, and real-time features.',
      difficulty: 'intermediate' as const,
      estimatedMinutes: 540,
      tags: ['typescript', 'nodejs', 'fullstack'],
      categoryId: categories[2]!.id,
      objectives: ['Design REST APIs', 'Implement JWT auth', 'Deploy a monorepo app'],
      status: 'coming_soon' as const,
      estimatedReleaseAt: new Date(Date.UTC(2026, 10, 1)),
    },
  ];

  const courses = [];
  for (const def of courseDefs) {
    const isPublished = def.status === 'published';
    const course = await prisma.course.upsert({
      where: { slug: def.slug },
      update: {
        title: def.title,
        subtitle: def.subtitle,
        description: def.description,
        status: def.status,
        difficulty: def.difficulty,
        estimatedMinutes: def.estimatedMinutes,
        tags: def.tags,
        learningObjectives: def.objectives,
        categoryId: def.categoryId,
        publishedAt: isPublished ? new Date() : null,
        estimatedReleaseAt: def.estimatedReleaseAt,
      },
      create: {
        slug: def.slug,
        title: def.title,
        subtitle: def.subtitle,
        description: def.description,
        status: def.status,
        difficulty: def.difficulty,
        estimatedMinutes: def.estimatedMinutes,
        tags: def.tags,
        learningObjectives: def.objectives,
        categoryId: def.categoryId,
        createdById: instructor.id,
        publishedAt: isPublished ? new Date() : null,
        estimatedReleaseAt: def.estimatedReleaseAt,
      },
    });
    courses.push(course);
  }

  const pythonCourse = courses[0]!;
  const reactCourse = courses[1]!;

  async function ensureCourseStructure(
    courseId: string,
    moduleTitle: string,
    chapterTitle: string,
    lessons: { slug: string; title: string; summary: string; minutes: number }[],
  ) {
    let module = await prisma.courseModule.findFirst({ where: { courseId, title: moduleTitle } });
    if (!module) {
      module = await prisma.courseModule.create({
        data: { courseId, title: moduleTitle, description: `${moduleTitle} content`, sortOrder: 0 },
      });
    }

    let chapter = await prisma.chapter.findFirst({ where: { moduleId: module.id, title: chapterTitle } });
    if (!chapter) {
      chapter = await prisma.chapter.create({
        data: { moduleId: module.id, title: chapterTitle, sortOrder: 0 },
      });
    }

    const createdLessons = [];
    for (let i = 0; i < lessons.length; i += 1) {
      const lessonDef = lessons[i]!;
      const lesson = await prisma.lesson.upsert({
        where: { chapterId_slug: { chapterId: chapter.id, slug: lessonDef.slug } },
        update: {
          title: lessonDef.title,
          summary: lessonDef.summary,
          estimatedMinutes: lessonDef.minutes,
          publishStatus: 'published',
          publishedAt: new Date(),
        },
        create: {
          chapterId: chapter.id,
          slug: lessonDef.slug,
          title: lessonDef.title,
          summary: lessonDef.summary,
          estimatedMinutes: lessonDef.minutes,
          publishStatus: 'published',
          publishedAt: new Date(),
          sortOrder: i,
          learningObjectives: [`Understand ${lessonDef.title}`],
        },
      });

      let topic = await prisma.topic.findFirst({ where: { lessonId: lesson.id } });
      if (!topic) {
        topic = await prisma.topic.create({
          data: { lessonId: lesson.id, title: 'Main content', sortOrder: 0 },
        });

        await prisma.lessonContentBlock.createMany({
          data: [
            {
              topicId: topic.id,
              blockKey: 'Introduction',
              type: 'markdown',
              title: 'Introduction',
              content: `# ${lessonDef.title}\n\nWelcome to this lesson. You'll learn core concepts through examples and practice.`,
              sortOrder: 0,
            },
            {
              topicId: topic.id,
              blockKey: 'CodeExecution',
              type: 'code_editor',
              title: 'Try it yourself',
              content: 'print("Hello, Learnverse!")',
              contentJson: { language: 'python', starterCode: 'print("Hello, Learnverse!")' },
              sortOrder: 1,
            },
            {
              topicId: topic.id,
              blockKey: 'AiTutor',
              type: 'ai_tutor',
              title: 'Ask the AI Tutor',
              content: 'Get hints and explanations tailored to your level.',
              sortOrder: 2,
            },
          ],
          skipDuplicates: true,
        });
      }

      createdLessons.push(lesson);
    }
    return createdLessons;
  }

  const pythonLessons = await ensureCourseStructure(pythonCourse.id, 'Getting Started', 'Core Python', [
    { slug: 'variables-and-types', title: 'Variables & Types', summary: 'Numbers, strings, booleans, and type conversion', minutes: 25 },
    { slug: 'control-flow', title: 'Control Flow', summary: 'if/else, loops, and comprehensions', minutes: 35 },
    { slug: 'functions-modules', title: 'Functions & Modules', summary: 'Reusable code and Python packages', minutes: 40 },
  ]);

  const reactLessons = await ensureCourseStructure(reactCourse.id, 'React Fundamentals', 'Components', [
    { slug: 'jsx-and-components', title: 'JSX & Components', summary: 'Building blocks of React UIs', minutes: 30 },
    { slug: 'state-and-effects', title: 'State & Effects', summary: 'useState and useEffect patterns', minutes: 45 },
  ]);

  for (const course of courses) {
    await prisma.courseEnrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
      update: { status: course.id === pythonCourse.id ? 'completed' : 'in_progress', progressPct: course.id === pythonCourse.id ? 100 : 42 },
      create: {
        userId: student.id,
        courseId: course.id,
        status: course.id === pythonCourse.id ? 'completed' : 'in_progress',
        progressPct: course.id === pythonCourse.id ? 100 : 42,
        completedAt: course.id === pythonCourse.id ? new Date() : null,
      },
    });
  }

  for (const lesson of pythonLessons) {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: student.id, lessonId: lesson.id } },
      update: { status: 'completed', completionPct: 100, completedAt: new Date(), timeSpentSeconds: 1800 },
      create: {
        userId: student.id,
        lessonId: lesson.id,
        status: 'completed',
        completionPct: 100,
        completedAt: new Date(),
        timeSpentSeconds: 1800,
        lastVisitedAt: new Date(),
      },
    });
  }

  if (reactLessons[0]) {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: student.id, lessonId: reactLessons[0].id } },
      update: { status: 'in_progress', completionPct: 65, timeSpentSeconds: 900 },
      create: {
        userId: student.id,
        lessonId: reactLessons[0].id,
        status: 'in_progress',
        completionPct: 65,
        timeSpentSeconds: 900,
        lastVisitedAt: new Date(),
      },
    });
  }

  const achievements = await prisma.achievement.findMany();
  const badges = await prisma.badge.findMany();
  const earnedAchievementCodes = ['first_lesson', 'lesson_streak_3', 'lesson_streak_7', 'courses_1', 'quiz_master'];
  for (const code of earnedAchievementCodes) {
    const achievement = achievements.find((a) => a.code === code);
    if (!achievement) continue;
    await prisma.userAchievement.upsert({
      where: { userId_achievementId: { userId: student.id, achievementId: achievement.id } },
      update: {},
      create: { userId: student.id, achievementId: achievement.id },
    });
  }

  for (const badge of badges.filter((b) => ['bronze_learner', 'silver_learner'].includes(b.code))) {
    await prisma.userBadge.upsert({
      where: { userId_badgeId: { userId: student.id, badgeId: badge.id } },
      update: {},
      create: { userId: student.id, badgeId: badge.id },
    });
  }

  const today = dailyPeriodKey();
  const week = weeklyPeriodKey();
  const month = monthlyPeriodKey();

  await prisma.userGoal.upsert({
    where: { userId_period_periodKey: { userId: student.id, period: 'daily', periodKey: today } },
    update: { progressLessons: 1, progressMinutes: 25, progressXp: 60 },
    create: {
      userId: student.id,
      period: 'daily',
      periodKey: today,
      targetLessons: 1,
      targetMinutes: 15,
      targetXp: 50,
      progressLessons: 1,
      progressMinutes: 25,
      progressXp: 60,
    },
  });

  await prisma.userGoal.upsert({
    where: { userId_period_periodKey: { userId: student.id, period: 'weekly', periodKey: week } },
    update: { progressLessons: 4, progressMinutes: 120, progressXp: 280 },
    create: {
      userId: student.id,
      period: 'weekly',
      periodKey: week,
      targetLessons: 5,
      targetMinutes: 120,
      targetXp: 300,
      progressLessons: 4,
      progressMinutes: 120,
      progressXp: 280,
    },
  });

  const challenge = await prisma.challenge.upsert({
    where: { period_periodKey_title: { period: 'weekly', periodKey: week, title: 'Complete 5 lessons' } },
    update: {},
    create: {
      period: 'weekly',
      periodKey: week,
      title: 'Complete 5 lessons',
      description: 'Finish five lessons this week to earn bonus XP',
      targetJson: { lessons: 5 },
      xpReward: 100,
      coinReward: 15,
    },
  });

  await prisma.userChallenge.upsert({
    where: { userId_challengeId: { userId: student.id, challengeId: challenge.id } },
    update: { progressJson: { lessons: 4 } },
    create: { userId: student.id, challengeId: challenge.id, progressJson: { lessons: 4 } },
  });

  const monthlyChallenge = await prisma.challenge.upsert({
    where: { period_periodKey_title: { period: 'monthly', periodKey: month, title: 'Study 10 hours' } },
    update: {},
    create: {
      period: 'monthly',
      periodKey: month,
      title: 'Study 10 hours',
      description: 'Log 600 minutes of study time this month',
      targetJson: { minutes: 600 },
      xpReward: 200,
      coinReward: 30,
    },
  });

  await prisma.userChallenge.upsert({
    where: { userId_challengeId: { userId: student.id, challengeId: monthlyChallenge.id } },
    update: { progressJson: { minutes: 520 } },
    create: { userId: student.id, challengeId: monthlyChallenge.id, progressJson: { minutes: 520 } },
  });

  await prisma.xpTransaction.createMany({
    data: [
      { userId: student.id, amount: 25, source: 'lesson_complete', description: 'Completed Variables & Types' },
      { userId: student.id, amount: 40, source: 'quiz_pass', description: 'Passed Control Flow quiz' },
      { userId: student.id, amount: 200, source: 'course_complete', description: 'Completed Python Foundations' },
      { userId: student.id, amount: 75, source: 'achievement_unlock', description: 'Quiz Master' },
    ],
    skipDuplicates: true,
  });

  await prisma.coinTransaction.createMany({
    data: [
      { userId: student.id, amount: 10, source: 'daily_reward', description: 'Daily reward' },
      { userId: student.id, amount: 25, source: 'course_complete', description: 'Course completion bonus' },
    ],
    skipDuplicates: true,
  });

  const miniProject = await prisma.miniProject.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      courseId: pythonCourse.id,
      lessonId: pythonLessons[2]?.id,
      title: 'CLI Task Manager',
      brief: 'Build a command-line task manager using Python dictionaries and file I/O.',
      maxScore: 100,
    },
  });

  await prisma.projectSubmission.upsert({
    where: { id: '00000000-0000-4000-8000-000000000002' },
    update: { status: 'graded', score: 92, feedback: 'Excellent structure and error handling.' },
    create: {
      id: '00000000-0000-4000-8000-000000000002',
      userId: student.id,
      courseId: pythonCourse.id,
      lessonId: pythonLessons[2]?.id,
      miniProjectId: miniProject.id,
      status: 'graded',
      content: 'Implemented add, list, complete, and persist tasks to JSON file.',
      repositoryUrl: 'https://github.com/demo/cli-task-manager',
      score: 92,
      feedback: 'Excellent structure and error handling.',
      gradedAt: new Date(),
    },
  });

  const certTemplate = await prisma.certificateTemplate.upsert({
    where: { id: '00000000-0000-4000-8000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000003',
      courseId: pythonCourse.id,
      title: 'Python Foundations Certificate',
      description: 'Awarded for completing all lessons and the capstone project.',
      minCompletionPct: 100,
    },
  });

  await prisma.userCertificate.upsert({
    where: { verificationCode: 'LV-PYTHON-2026-DEMO' },
    update: {},
    create: {
      userId: student.id,
      courseId: pythonCourse.id,
      templateId: certTemplate.id,
      title: 'Python Foundations — Certificate of Completion',
      verificationCode: 'LV-PYTHON-2026-DEMO',
      metadataJson: { grade: 'A', completionDate: new Date().toISOString() },
    },
  });

  const firstPythonLesson = pythonLessons[0];
  if (firstPythonLesson) {
    let quiz = await prisma.quiz.findFirst({ where: { lessonId: firstPythonLesson.id } });
    if (!quiz) {
      quiz = await prisma.quiz.create({
        data: {
          lessonId: firstPythonLesson.id,
          title: 'Variables Quiz',
          passingScore: 70,
          sortOrder: 0,
          questions: {
            create: [
              {
                prompt: 'Which type does `42` represent in Python?',
                sortOrder: 0,
                options: {
                  create: [
                    { text: 'int', isCorrect: true, sortOrder: 0 },
                    { text: 'str', isCorrect: false, sortOrder: 1 },
                    { text: 'float', isCorrect: false, sortOrder: 2 },
                  ],
                },
              },
            ],
          },
        },
      });
    }

    await prisma.quizAttempt.createMany({
      data: [
        {
          userId: student.id,
          lessonId: firstPythonLesson.id,
          quizId: quiz.id,
          score: 95,
          answersJson: { q1: 'int' },
        },
      ],
      skipDuplicates: true,
    });
  }

  const pythonComplete = await seedPythonComplete(
    prisma,
    instructor.id,
    categories[0]!.id,
    { structureOnly: true },
  );

  await seedPythonCompleteEnrollments(prisma, pythonComplete.courseId, [
    student.id,
    instructor.id,
  ]);

  const templateResult = await applyPythonTemplatesSeed(prisma, 'python-complete');

  const pythonMastery = await seedPythonCurriculum(
    prisma,
    instructor.id,
    categories[0]!.id,
  );

  console.log('✅ Demo users:');
  console.log('   student@learnverse.app / Demo1234!');
  console.log('   admin@learnverse.app / Demo1234!');
  console.log('   instructor@learnverse.app / Demo1234!');
  console.log(`✅ ${courses.length} courses, ${leaderboardUsers.length + 3} users seeded`);
  console.log(`✅ Python Complete: ${pythonComplete.moduleCount} modules, ${pythonComplete.lessonCount} lessons (structure only)`);
  console.log(`✅ Python templates applied: ${templateResult.blocksCreated} blocks across ${templateResult.lessonsProcessed} lessons`);
  console.log(`✅ Python Mastery curriculum: ${pythonMastery.lessonCount} lessons (metadata only)`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
