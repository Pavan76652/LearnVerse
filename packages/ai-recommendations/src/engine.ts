import type {
  AiRecommendationItem,
  LearnerAnalysisProfile,
  RecommendationLessonSignal,
  RecommendationReason,
  RoadmapMilestone,
  StudyPlanItem,
} from '@learnverse/types';

function lessonHref(lesson: RecommendationLessonSignal): string {
  return `/learn/lessons/${lesson.lessonId}`;
}

function withReason(
  item: AiRecommendationItem,
  reason: RecommendationReason,
): AiRecommendationItem {
  return {
    ...item,
    reason,
    metadata: { ...item.metadata, reason },
  };
}

/**
 * Ranked next-best activity from observable learning signals.
 * Pure function — no database and no AI.
 *
 * Priority order (highest first):
 * 1. Incomplete daily goal
 * 2. Recently viewed incomplete lesson
 * 3. Other incomplete lessons (current progress)
 * 4. Weak topic revision
 * 5. Quiz practice when accuracy is low
 */
export function buildNextBestActivity(
  profile: LearnerAnalysisProfile,
): AiRecommendationItem | null {
  const ranked = buildRecommendations(profile);
  return ranked[0] ?? null;
}

/**
 * Reusable heuristic recommendation engine.
 * Emits recommendations only when backing data exists — never invents content.
 */
export function buildRecommendations(profile: LearnerAnalysisProfile): AiRecommendationItem[] {
  const items: AiRecommendationItem[] = [];
  const seenLessonIds = new Set<string>();

  // Prefer today's resolved dailyGoal; fall back to any open daily goal on the profile.
  const dailyGoal =
    profile.dailyGoal ??
    (() => {
      const openDaily = profile.goals.find(
        (goal) => goal.period === 'daily' && !goal.completed && goal.targetLessons > 0,
      );
      if (!openDaily) return null;
      return {
        progressLessons: openDaily.progressLessons,
        targetLessons: openDaily.targetLessons,
        progressMinutes: 0,
        targetMinutes: 0,
        completed: false,
      };
    })();

  if (dailyGoal && !dailyGoal.completed && dailyGoal.targetLessons > 0) {
    const remaining = Math.max(0, dailyGoal.targetLessons - dailyGoal.progressLessons);
    items.push(
      withReason(
        {
          type: 'daily_goal',
          title: remaining > 0 ? `Finish today's goal` : `Hit today's study target`,
          description:
            remaining > 0
              ? `${dailyGoal.progressLessons}/${dailyGoal.targetLessons} lessons done — ${remaining} left today.`
              : `${dailyGoal.progressMinutes}/${dailyGoal.targetMinutes} study minutes toward today's goal.`,
          priority: 120,
          metadata: { goal: dailyGoal },
          href: '/dashboard',
        },
        'daily_goal',
      ),
    );
  }

  for (const [index, lesson] of profile.recentlyViewedLessons.slice(0, 3).entries()) {
    if (seenLessonIds.has(lesson.lessonId)) continue;
    if (lesson.completionPct >= 100) continue;
    seenLessonIds.add(lesson.lessonId);
    items.push(
      withReason(
        {
          type: 'next_lesson',
          title: `Resume: ${lesson.lessonTitle}`,
          description: `You left ${lesson.courseTitle} at ${Math.round(lesson.completionPct)}% — pick up where you stopped.`,
          priority: 115 - index,
          metadata: {
            lessonId: lesson.lessonId,
            courseId: lesson.courseId,
            courseSlug: lesson.courseSlug,
            completionPct: lesson.completionPct,
          },
          href: lessonHref(lesson),
        },
        'recently_viewed',
      ),
    );
  }

  for (const [index, lesson] of profile.incompleteLessons.slice(0, 4).entries()) {
    if (seenLessonIds.has(lesson.lessonId)) continue;
    seenLessonIds.add(lesson.lessonId);
    items.push(
      withReason(
        {
          type: 'next_lesson',
          title: `Continue: ${lesson.lessonTitle}`,
          description: `In progress in ${lesson.courseTitle} (${Math.round(lesson.completionPct)}% complete).`,
          priority: 105 - index,
          metadata: {
            lessonId: lesson.lessonId,
            courseId: lesson.courseId,
            courseSlug: lesson.courseSlug,
            completionPct: lesson.completionPct,
          },
          href: lessonHref(lesson),
        },
        'incomplete_lesson',
      ),
    );
  }

  for (const [index, topic] of profile.weakTopics.slice(0, 3).entries()) {
    items.push(
      withReason(
        {
          type: 'revision',
          title: `Revise: ${topic.title}`,
          description: `Your score is ${Math.round(topic.avgScore)}% in ${topic.courseTitle}. Focus revision here.`,
          priority: 95 - index,
          metadata: { topicId: topic.topicId, courseTitle: topic.courseTitle },
          href: '/learn/revision',
        },
        'weak_topic',
      ),
    );
  }

  if (profile.averageQuizScore > 0 && profile.averageQuizScore < 75 && profile.completedLessons > 0) {
    items.push(
      withReason(
        {
          type: 'practice_question',
          title: 'Quiz practice session',
          description: `Your average quiz score is ${Math.round(profile.averageQuizScore)}%. Review recent lessons and retake quizzes.`,
          priority: 80,
          metadata: { avgScore: profile.averageQuizScore },
          href: '/dashboard',
        },
        'quiz_performance',
      ),
    );
  }

  for (const [index, topic] of profile.strongTopics.slice(0, 2).entries()) {
    items.push({
      type: 'practice_question',
      title: `Practice challenge: ${topic.title}`,
      description: `You're strong here (${Math.round(topic.avgScore)}%). Try harder practice questions.`,
      priority: 60 - index,
      metadata: { topicId: topic.topicId },
      reason: 'quiz_performance',
    });
  }

  if (profile.projectsCompleted < 2 && profile.completedLessons >= 5) {
    items.push({
      type: 'project',
      title: 'Start a mini project',
      description: 'Apply what you learned by completing a hands-on project.',
      priority: 50,
      metadata: {},
      href: '/projects',
    });
  }

  const incompleteGoal = profile.goals.find((goal) => !goal.completed && goal.period !== 'daily');
  if (incompleteGoal) {
    items.push(
      withReason(
        {
          type: 'daily_goal',
          title: `${incompleteGoal.period} goal in progress`,
          description: `${incompleteGoal.progressLessons}/${incompleteGoal.targetLessons} lessons done. Stay on track!`,
          priority: 45,
          metadata: { goal: incompleteGoal },
          href: '/dashboard',
        },
        'daily_goal',
      ),
    );
  }

  return items.sort((a, b) => b.priority - a.priority);
}

export function buildRoadmapMilestones(
  profile: LearnerAnalysisProfile,
  nextLessons: Array<{ lessonId: string; lessonTitle: string; courseTitle: string; courseId: string }>,
): RoadmapMilestone[] {
  const milestones: RoadmapMilestone[] = [];
  const now = new Date();

  for (const [index, lesson] of nextLessons.slice(0, 4).entries()) {
    const target = new Date(now);
    target.setUTCDate(target.getUTCDate() + (index + 1) * 3);
    milestones.push({
      id: `milestone-${index + 1}`,
      title: lesson.lessonTitle,
      description: `Complete lesson in ${lesson.courseTitle}`,
      targetDate: target.toISOString(),
      status: index === 0 ? 'in_progress' : 'pending',
      lessonId: lesson.lessonId,
      courseId: lesson.courseId,
    });
  }

  for (const [index, topic] of profile.weakTopics.slice(0, 2).entries()) {
    const target = new Date(now);
    target.setUTCDate(target.getUTCDate() + 10 + index * 5);
    milestones.push({
      id: `revision-${topic.topicId}`,
      title: `Master: ${topic.title}`,
      description: `Raise mastery from ${Math.round(topic.avgScore)}% through revision and practice`,
      targetDate: target.toISOString(),
      status: 'pending',
      courseId: null,
      lessonId: null,
    });
  }

  if (profile.projectsCompleted < 3) {
    milestones.push({
      id: 'milestone-project',
      title: 'Complete a capstone project',
      description: 'Demonstrate end-to-end skills with a portfolio-worthy project',
      targetDate: new Date(now.getTime() + 30 * 86400000).toISOString(),
      status: 'pending',
    });
  }

  return milestones;
}

export function buildWeeklyPlan(profile: LearnerAnalysisProfile): StudyPlanItem[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const minutesPerDay = Math.max(
    20,
    Math.min(90, Math.round(profile.totalStudyMinutes / Math.max(profile.recentActivityDays, 7))),
  );

  return days.map((day, index) => {
    const tasks = [];
    if (index < 5) {
      tasks.push({
        title: 'Complete 1 lesson',
        description: 'Progress through your active course',
        type: 'lesson',
        durationMinutes: minutesPerDay,
      });
    }
    if (index === 2 || index === 5) {
      tasks.push({
        title: 'Revision session',
        description: 'Review weak topics and flashcards',
        type: 'revision',
        durationMinutes: 25,
      });
    }
    if (index === 4 && profile.averageQuizScore < 80) {
      tasks.push({
        title: 'Quiz practice',
        description: 'Retake quizzes on recent lessons',
        type: 'practice',
        durationMinutes: 20,
      });
    }
    if (index === 6) {
      tasks.push({
        title: 'Weekly review',
        description: 'Reflect on progress and plan next week',
        type: 'review',
        durationMinutes: 15,
      });
    }
    return { day, label: day, tasks };
  });
}

export function buildMonthlyPlan(profile: LearnerAnalysisProfile): StudyPlanItem[] {
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  return weeks.map((week, index) => ({
    day: `week-${index + 1}`,
    label: week,
    tasks: [
      {
        title: `Complete ${Math.max(2, 4 - index)} lessons`,
        description: 'Steady course progress',
        type: 'lesson',
        durationMinutes: 120,
      },
      ...(index === 1
        ? [
            {
              title: 'Mini project',
              description: 'Apply concepts hands-on',
              type: 'project',
              durationMinutes: 180,
            },
          ]
        : []),
      ...(profile.weakTopics.length > 0 && index === 2
        ? [
            {
              title: 'Focus revision block',
              description: `Target: ${profile.weakTopics[0]!.title}`,
              type: 'revision',
              durationMinutes: 90,
            },
          ]
        : []),
      ...(index === 3
        ? [
            {
              title: 'Monthly assessment',
              description: 'Review goals and quiz performance',
              type: 'review',
              durationMinutes: 60,
            },
          ]
        : []),
    ],
  }));
}

export function buildAiFeedback(profile: LearnerAnalysisProfile): string {
  const parts: string[] = [];

  if (profile.completedLessons === 0) {
    return 'Welcome! Start your first lesson to unlock personalized recommendations and a learning roadmap.';
  }

  parts.push(
    `You've completed ${profile.completedLessons} lessons with ${profile.totalStudyMinutes} minutes of study time.`,
  );

  if (profile.averageQuizScore >= 85) {
    parts.push(
      'Your quiz performance is excellent — consider tackling harder projects and interview questions.',
    );
  } else if (profile.averageQuizScore > 0 && profile.averageQuizScore < 65) {
    parts.push(
      'Focus on revision and practice quizzes to strengthen understanding before moving forward.',
    );
  } else if (profile.averageQuizScore > 0) {
    parts.push('Your quiz scores show solid progress. Keep balancing new lessons with revision.');
  }

  if (profile.weakTopics.length > 0) {
    parts.push(
      `Priority areas: ${profile.weakTopics
        .slice(0, 3)
        .map((topic) => topic.title)
        .join(', ')}.`,
    );
  }

  if (profile.streakCurrent >= 7) {
    parts.push(`Impressive ${profile.streakCurrent}-day streak! Consistency is your superpower.`);
  }

  return parts.join(' ');
}

export function buildInsights(profile: LearnerAnalysisProfile): Array<{
  category: 'strength' | 'weakness' | 'habit' | 'goal' | 'feedback' | 'milestone';
  title: string;
  content: string;
  metadata: Record<string, unknown>;
}> {
  const insights: Array<{
    category: 'strength' | 'weakness' | 'habit' | 'goal' | 'feedback' | 'milestone';
    title: string;
    content: string;
    metadata: Record<string, unknown>;
  }> = [];

  for (const topic of profile.strongTopics.slice(0, 3)) {
    insights.push({
      category: 'strength',
      title: `Strong in ${topic.title}`,
      content: `Average score ${Math.round(topic.avgScore)}% in ${topic.courseTitle}.`,
      metadata: { topicId: topic.topicId },
    });
  }

  for (const topic of profile.weakTopics.slice(0, 3)) {
    insights.push({
      category: 'weakness',
      title: `Needs work: ${topic.title}`,
      content: `Score ${Math.round(topic.avgScore)}% — schedule revision this week.`,
      metadata: { topicId: topic.topicId },
    });
  }

  insights.push({
    category: 'habit',
    title: 'Study consistency',
    content: `Active ${profile.recentActivityDays} of the last 30 days. ${profile.streakCurrent}-day current streak.`,
    metadata: { streak: profile.streakCurrent, activeDays: profile.recentActivityDays },
  });

  for (const goal of profile.goals.filter((goal) => !goal.completed)) {
    insights.push({
      category: 'goal',
      title: `${goal.period} goal progress`,
      content: `${goal.progressLessons}/${goal.targetLessons} lessons completed toward your goal.`,
      metadata: { goal },
    });
  }

  insights.push({
    category: 'feedback',
    title: 'Learning coach',
    content: buildAiFeedback(profile),
    metadata: {},
  });

  if (profile.completedLessons > 0 && profile.completedLessons % 10 === 0) {
    insights.push({
      category: 'milestone',
      title: `${profile.completedLessons} lessons milestone`,
      content: 'Great progress! You are building strong learning momentum.',
      metadata: { lessons: profile.completedLessons },
    });
  }

  return insights;
}
