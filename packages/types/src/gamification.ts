export type GoalPeriod = 'daily' | 'weekly' | 'monthly';
export type ChallengePeriod = 'weekly' | 'monthly';
export type XpSource =
  | 'lesson_complete'
  | 'quiz_pass'
  | 'practice_challenge'
  | 'daily_mission'
  | 'assignment_submit'
  | 'project_complete'
  | 'course_complete'
  | 'streak_bonus'
  | 'daily_reward'
  | 'challenge_complete'
  | 'certificate_earned'
  | 'achievement_unlock'
  | 'playground_usage';

export interface XpAwardResult {
  awarded: boolean;
  amount: number;
  coins: number;
  source: XpSource;
  description: string | null;
  xpTotal: number;
  level: number;
  previousLevel: number;
  leveledUp: boolean;
  skippedReason?: 'capped' | 'zero' | 'duplicate';
  /** Achievements unlocked as a side-effect of this award (Achievement Engine). */
  unlockedAchievements?: AchievementUnlockPayload[];
  /** Daily missions newly completed as a side-effect of this award. */
  completedMissions?: DailyMissionCompletionPayload[];
  /** Streak celebration when the daily streak advances on this award. */
  streakCelebration?: StreakCelebrationPayload;
}

export interface DailyMissionCompletionPayload {
  code: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
}

export interface DailyMissionProgressInfo {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: string;
}

export interface DailyMissionRewardInfo {
  xp: number;
  coins: number;
}

export interface DailyMissionItem {
  code: string;
  title: string;
  description: string;
  icon: string;
  accent: string | null;
  progress: DailyMissionProgressInfo;
  reward: DailyMissionRewardInfo;
  completed: boolean;
  completedAt: string | null;
  rewardGranted: boolean;
}

export interface DailyMissionBoard {
  periodKey: string;
  resetsAt: string;
  missions: DailyMissionItem[];
  completedCount: number;
  totalCount: number;
  allComplete: boolean;
  overallPercent: number;
}

export type StreakDayStatus = 'active' | 'missed' | 'frozen' | 'today' | 'future' | 'empty';

export interface StreakCalendarDayItem {
  date: string;
  status: StreakDayStatus;
  inCurrentStreak: boolean;
  missed: boolean;
}

export interface StreakPeriodProgress {
  current: number;
  activeDays: number;
  target: number;
  percent: number;
}

export interface StreakSnapshot {
  daily: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
    activeToday: boolean;
  };
  weekly: StreakPeriodProgress;
  monthly: StreakPeriodProgress;
  longest: number;
  freeze: {
    enabled: boolean;
    available: number;
    activeUntil: string | null;
  };
  recovery: {
    eligible: boolean;
    missedDate: string | null;
    windowDays: number;
    enabled: boolean;
  };
  calendar: StreakCalendarDayItem[];
  milestone: {
    next: number | null;
    current: number;
    target: number;
    percent: number;
    justReached: number | null;
  };
}

export interface StreakCelebrationPayload {
  previous: number;
  current: number;
  longest: number;
  milestone: number | null;
}

export interface AchievementUnlockPayload {
  code: string;
  title: string;
  description: string;
  icon: string;
  kind: 'standard' | 'secret' | 'milestone';
  xpReward: number;
}

export interface XpTransactionItem {
  id: string;
  amount: number;
  source: XpSource;
  description: string | null;
  createdAt: string;
}

export interface GamificationProfile {
  xpTotal: number;
  coinsTotal: number;
  level: number;
  xpToNextLevel: { current: number; required: number; progress: number };
  streakCurrent: number;
  streakLongest: number;
  lessonsCompleted: number;
  coursesCompleted: number;
  totalStudyMinutes: number;
  leaderboardOptIn: boolean;
}

export interface AchievementProgressInfo {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: string;
}

export interface AchievementItem {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  kind: 'standard' | 'secret' | 'milestone';
  xpReward: number;
  coinReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
  locked: boolean;
  isSecret: boolean;
  isMilestone: boolean;
  progress: AchievementProgressInfo | null;
}

export interface BadgeProgressInfo {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: string;
}

export interface BadgeItem {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: string;
  category: string;
  accent: string | null;
  earned: boolean;
  earnedAt: string | null;
  locked: boolean;
  progress: BadgeProgressInfo;
}

export interface UserGoalItem {
  id: string;
  period: GoalPeriod;
  periodKey: string;
  targetLessons: number;
  targetMinutes: number;
  targetXp: number;
  progressLessons: number;
  progressMinutes: number;
  progressXp: number;
  completed: boolean;
  completedAt: string | null;
}

export interface ChallengeItem {
  id: string;
  period: ChallengePeriod;
  periodKey: string;
  title: string;
  description: string;
  target: Record<string, number>;
  progress: Record<string, number>;
  xpReward: number;
  coinReward: number;
  completed: boolean;
  completedAt: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  xpTotal: number;
  level: number;
  streakCurrent: number;
}

export interface DailyRewardStatus {
  claimedToday: boolean;
  streakDay: number;
  nextReward: { xp: number; coins: number };
  lastClaimDate: string | null;
}

export interface UserCertificateItem {
  id: string;
  courseId: string;
  courseTitle?: string;
  title: string;
  verificationCode: string;
  issuedAt: string;
}

export interface StudentDashboard {
  profile: GamificationProfile;
  stats: {
    enrolledCourses: number;
    completedCourses: number;
    completedLessons: number;
    totalTimeSpentSeconds: number;
    averageQuizScore: number;
    averageAssignmentScore: number;
    projectsCompleted: number;
    certificatesEarned: number;
  };
  goals: UserGoalItem[];
  challenges: ChallengeItem[];
  recentAchievements: AchievementItem[];
  recentXp: XpTransactionItem[];
  dailyReward: DailyRewardStatus;
  certificates: UserCertificateItem[];
}

export interface AdminAnalytics {
  totals: {
    users: number;
    activeUsers7d: number;
    enrollments: number;
    completedCourses: number;
    completedLessons: number;
    certificatesIssued: number;
    totalXpAwarded: number;
    averageQuizScore: number;
    averageAssignmentScore: number;
  };
  topLearners: LeaderboardEntry[];
  recentActivity: Array<{
    type: string;
    userId: string;
    displayName: string;
    description: string;
    createdAt: string;
  }>;
}

export interface ProgressSummary {
  lessonProgress: Array<{
    lessonId: string;
    lessonTitle: string;
    courseId: string;
    courseTitle: string;
    status: string;
    completionPct: number;
    timeSpentSeconds: number;
    completedAt: string | null;
  }>;
  enrollments: Array<{
    courseId: string;
    courseTitle: string;
    progressPct: number;
    status: string;
    completedAt: string | null;
  }>;
  quizScores: Array<{ quizId: string; lessonId: string; score: number; attemptedAt: string }>;
  assignmentScores: Array<{ assignmentId: string; score: number | null; submittedAt: string }>;
  projectCompletions: Array<{ projectId: string; score: number | null; submittedAt: string }>;
}
