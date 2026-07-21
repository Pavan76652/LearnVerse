export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';

export interface ActivityTrendPoint {
  date: string;
  label: string;
  studyMinutes: number;
  lessonsCompleted: number;
  xpEarned: number;
  quizzesTaken: number;
  quizAccuracy: number;
  assignmentsSubmitted: number;
  assignmentAccuracy: number;
  projectsCompleted: number;
  active: boolean;
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export function parseRangeDays(range: string): number {
  const map: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 };
  return map[range] ?? 30;
}

export function dateRangeFromDays(days: number): Date[] {
  const dates: Date[] = [];
  const today = startOfDay(new Date());
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    dates.push(d);
  }
  return dates;
}

export function formatLabel(date: Date, period: AnalyticsPeriod): string {
  if (period === 'monthly') {
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  }
  if (period === 'weekly') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function weekKey(date: Date): string {
  const d = startOfDay(date);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return toDateKey(d);
}

export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function emptyTrendPoint(date: Date, period: AnalyticsPeriod): ActivityTrendPoint {
  return {
    date: period === 'monthly' ? monthKey(date) : period === 'weekly' ? weekKey(date) : toDateKey(date),
    label: formatLabel(date, period),
    studyMinutes: 0,
    lessonsCompleted: 0,
    xpEarned: 0,
    quizzesTaken: 0,
    quizAccuracy: 0,
    assignmentsSubmitted: 0,
    assignmentAccuracy: 0,
    projectsCompleted: 0,
    active: false,
  };
}

export function bucketDailyActivity(
  rows: Array<{
    activityDate: Date;
    studyMinutes: number;
    lessonsCompleted: number;
    xpEarned: number;
    quizzesTaken: number;
    quizScoreSum: number;
    assignmentsSubmitted: number;
    assignmentScoreSum: number;
    projectsCompleted: number;
  }>,
  period: AnalyticsPeriod,
  days: number,
): ActivityTrendPoint[] {
  const dates = dateRangeFromDays(days);
  const map = new Map<string, ActivityTrendPoint>();

  for (const date of dates) {
    const key = period === 'monthly' ? monthKey(date) : period === 'weekly' ? weekKey(date) : toDateKey(date);
    if (!map.has(key)) {
      map.set(key, emptyTrendPoint(date, period));
    }
  }

  for (const row of rows) {
    const key =
      period === 'monthly'
        ? monthKey(row.activityDate)
        : period === 'weekly'
          ? weekKey(row.activityDate)
          : toDateKey(row.activityDate);
    const point = map.get(key) ?? emptyTrendPoint(row.activityDate, period);

    point.studyMinutes += row.studyMinutes;
    point.lessonsCompleted += row.lessonsCompleted;
    point.xpEarned += row.xpEarned;
    point.quizzesTaken += row.quizzesTaken;
    point.assignmentsSubmitted += row.assignmentsSubmitted;
    point.projectsCompleted += row.projectsCompleted;
    point.active = point.active || row.studyMinutes > 0 || row.lessonsCompleted > 0;

    const quizTotal = row.quizzesTaken;
    if (quizTotal > 0) {
      const prevCount = point.quizzesTaken - quizTotal;
      const prevSum = point.quizAccuracy * Math.max(prevCount, 0);
      point.quizAccuracy = (prevSum + row.quizScoreSum) / point.quizzesTaken;
    }

    const assignTotal = row.assignmentsSubmitted;
    if (assignTotal > 0) {
      const prevCount = point.assignmentsSubmitted - assignTotal;
      const prevSum = point.assignmentAccuracy * Math.max(prevCount, 0);
      point.assignmentAccuracy = (prevSum + row.assignmentScoreSum) / point.assignmentsSubmitted;
    }

    map.set(key, point);
  }

  return Array.from(map.values());
}

export function scoreToMastery(avgScore: number): 'weak' | 'learning' | 'strong' {
  if (avgScore < 60) return 'weak';
  if (avgScore >= 85) return 'strong';
  return 'learning';
}

export function calcAccuracy(scoreSum: number, count: number): number {
  if (count <= 0) return 0;
  return Math.round((scoreSum / count) * 10) / 10;
}
