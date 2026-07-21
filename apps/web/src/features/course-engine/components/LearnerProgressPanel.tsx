import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, ProgressBar, Text } from '@learnverse/ui';

interface LearnerProgressPanelProps {
  stats: {
    enrolledCourses: number;
    completedCourses: number;
    completedLessons: number;
    totalTimeSpentSeconds: number;
    averageQuizScore: number;
    averageAssignmentScore: number;
  };
}

export function LearnerProgressPanel({ stats }: LearnerProgressPanelProps) {
  const timeHours = Math.round((stats.totalTimeSpentSeconds / 3600) * 10) / 10;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Card>
        <CardHeader>
          <CardTitle>Learning Analytics</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lv border border-border p-3">
            <Text size="sm">Enrolled Courses</Text>
            <Text size="lg" className="font-semibold text-foreground">
              {stats.enrolledCourses}
            </Text>
          </div>
          <div className="rounded-lv border border-border p-3">
            <Text size="sm">Completed Courses</Text>
            <Text size="lg" className="font-semibold text-foreground">
              {stats.completedCourses}
            </Text>
          </div>
          <div className="rounded-lv border border-border p-3">
            <Text size="sm">Completed Lessons</Text>
            <Text size="lg" className="font-semibold text-foreground">
              {stats.completedLessons}
            </Text>
          </div>
          <div className="rounded-lv border border-border p-3">
            <Text size="sm">Study Time</Text>
            <Text size="lg" className="font-semibold text-foreground">
              {timeHours}h
            </Text>
          </div>
          <ProgressBar label="Avg Quiz Score" value={stats.averageQuizScore} showValue />
          <ProgressBar label="Avg Assignment Score" value={stats.averageAssignmentScore} showValue />
        </CardContent>
      </Card>
    </motion.div>
  );
}
