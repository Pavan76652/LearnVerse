import type { StudentIntelligenceOverview } from '@learnverse/types';
import {
  Activity,
  BrainCircuit,
  Clock,
  Flame,
  Target,
  TerminalSquare,
  UserCheck,
  Users,
} from 'lucide-react';
import { AnalyticsStatGrid, type AnalyticsStat } from '../../admin-analytics/components/AnalyticsStatGrid';

/** KPI grid for the Student Intelligence overview, built on the shared stat grid. */
export function IntelligenceOverviewGrid({ overview }: { overview: StudentIntelligenceOverview }) {
  const stats: AnalyticsStat[] = [
    {
      id: 'students',
      label: 'Students',
      value: overview.totalStudents,
      icon: <Users className="h-4 w-4" aria-hidden />,
      hint: `${overview.activeToday} active today`,
    },
    {
      id: 'active7d',
      label: 'Active (7 days)',
      value: overview.active7d,
      icon: <UserCheck className="h-4 w-4" aria-hidden />,
      hint: `${overview.inactive7d} inactive`,
    },
    {
      id: 'study-hours',
      label: 'Total study hours',
      value: overview.totalStudyHours,
      icon: <Clock className="h-4 w-4" aria-hidden />,
      hint: `${overview.avgDailyMinutes} min avg / active day`,
    },
    {
      id: 'quiz-accuracy',
      label: 'Avg quiz accuracy',
      value: overview.avgQuizAccuracy,
      suffix: '%',
      decimals: 1,
      icon: <Target className="h-4 w-4" aria-hidden />,
      hint: `${overview.totalQuizAttempts.toLocaleString()} attempts`,
    },
    {
      id: 'playground',
      label: 'Playground runs',
      value: overview.totalPlaygroundRuns,
      icon: <TerminalSquare className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'practice',
      label: 'Practice attempts',
      value: overview.totalPracticeAttempts,
      icon: <BrainCircuit className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'streak',
      label: 'Avg streak',
      value: overview.avgStreak,
      suffix: ' days',
      decimals: 1,
      icon: <Flame className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'active-today',
      label: 'Active today',
      value: overview.activeToday,
      icon: <Activity className="h-4 w-4" aria-hidden />,
    },
  ];

  return <AnalyticsStatGrid stats={stats} />;
}
