import type { AdminAnalyticsTrendPoint, AdminLearningAnalytics } from '@learnverse/types';

function buildTrend(days: number, scale: number): AdminAnalyticsTrendPoint[] {
  const points: AdminAnalyticsTrendPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86400000);
    // Deterministic pseudo-random wave so the preview looks alive but stable.
    const wave = Math.abs(Math.sin((days - i) * 0.9)) + 0.35;
    points.push({
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      activeUsers: Math.round(wave * scale * 0.8),
      studyMinutes: Math.round(wave * scale * 6),
      lessonsCompleted: Math.round(wave * scale * 1.4),
      xpAwarded: Math.round(wave * scale * 30),
      enrollments: Math.round(wave * scale * 0.3),
      quizAccuracy: Math.round(60 + wave * 30),
    });
  }
  return points;
}

/**
 * Offline preview shown when the analytics API is unreachable. Clearly labeled
 * in the UI — never mixed with real data.
 */
export const SAMPLE_ADMIN_ANALYTICS: AdminLearningAnalytics = {
  totals: {
    users: 1284,
    activeUsersToday: 86,
    activeUsers7d: 412,
    activeUsers30d: 739,
    newRegistrations: 97,
    courses: 26,
    lessons: 348,
    enrollments: 2150,
    completedCourses: 486,
    completedLessons: 9340,
    completionRate: 22.6,
    avgStudyMinutesPerLearner: 184,
    certificatesIssued: 231,
    totalXpAwarded: 1_240_500,
    averageQuizScore: 78,
    averageAssignmentScore: 82,
    totalStudyHours: 5320,
    avgStreak: 4.2,
  },
  trends: {
    daily: buildTrend(30, 40),
    weekly: buildTrend(12, 160),
    monthly: buildTrend(6, 520),
  },
  topCourses: [
    { courseId: 's1', courseTitle: 'Python Complete', enrollments: 640, completions: 212, completionRate: 33, avgProgressPct: 58, avgQuizScore: 81 },
    { courseId: 's2', courseTitle: 'JavaScript Essentials', enrollments: 512, completions: 141, completionRate: 27, avgProgressPct: 49, avgQuizScore: 76 },
    { courseId: 's3', courseTitle: 'Data Structures & Algorithms', enrollments: 388, completions: 84, completionRate: 21, avgProgressPct: 44, avgQuizScore: 72 },
    { courseId: 's4', courseTitle: 'SQL & Databases', enrollments: 305, completions: 96, completionRate: 31, avgProgressPct: 55, avgQuizScore: 79 },
    { courseId: 's5', courseTitle: 'Machine Learning Basics', enrollments: 214, completions: 38, completionRate: 18, avgProgressPct: 37, avgQuizScore: 70 },
  ],
  topLessons: [
    { lessonId: 'l1', lessonTitle: 'Variables & Data Types', courseTitle: 'Python Complete', completions: 590, avgCompletionPct: 96, totalTimeMinutes: 8200 },
    { lessonId: 'l2', lessonTitle: 'Loops & Iteration', courseTitle: 'Python Complete', completions: 468, avgCompletionPct: 92, totalTimeMinutes: 7440 },
    { lessonId: 'l3', lessonTitle: 'Functions Deep Dive', courseTitle: 'Python Complete', completions: 401, avgCompletionPct: 89, totalTimeMinutes: 6910 },
    { lessonId: 'l4', lessonTitle: 'DOM Manipulation', courseTitle: 'JavaScript Essentials', completions: 322, avgCompletionPct: 87, totalTimeMinutes: 5030 },
    { lessonId: 'l5', lessonTitle: 'SELECT & JOIN Queries', courseTitle: 'SQL & Databases', completions: 289, avgCompletionPct: 90, totalTimeMinutes: 4480 },
  ],
  topLearners: [
    { rank: 1, userId: 'u1', displayName: 'Aarav Sharma', avatarUrl: null, xpTotal: 24_800, level: 18, streakCurrent: 32, lessonsCompleted: 142 },
    { rank: 2, userId: 'u2', displayName: 'Meera Patel', avatarUrl: null, xpTotal: 22_150, level: 17, streakCurrent: 21, lessonsCompleted: 128 },
    { rank: 3, userId: 'u3', displayName: 'Rohan Gupta', avatarUrl: null, xpTotal: 19_400, level: 15, streakCurrent: 14, lessonsCompleted: 117 },
  ],
  recentActivity: [
    { type: 'xp', userId: 'u1', displayName: 'Aarav Sharma', description: 'Completed "Functions Deep Dive" (+25 XP)', createdAt: new Date(Date.now() - 12 * 60000).toISOString() },
    { type: 'xp', userId: 'u2', displayName: 'Meera Patel', description: 'Scored 95% on Loops quiz (+60 XP)', createdAt: new Date(Date.now() - 48 * 60000).toISOString() },
    { type: 'xp', userId: 'u3', displayName: 'Rohan Gupta', description: 'Day 14 streak bonus (+5 XP)', createdAt: new Date(Date.now() - 3 * 3600000).toISOString() },
    { type: 'xp', userId: 'u4', displayName: 'Sara Khan', description: 'Enrolled in Python Complete', createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
    { type: 'xp', userId: 'u5', displayName: 'Dev Joshi', description: 'Earned Course Completion certificate (+150 XP)', createdAt: new Date(Date.now() - 26 * 3600000).toISOString() },
  ],
};
