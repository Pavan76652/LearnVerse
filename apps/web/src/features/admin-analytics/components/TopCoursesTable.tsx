import { ProgressBar, Text } from '@learnverse/ui';
import type { AdminCourseAnalytics } from '@learnverse/types';

/** Ranked table of the platform's most-enrolled courses. */
export function TopCoursesTable({ courses }: { courses: AdminCourseAnalytics[] }) {
  if (courses.length === 0) {
    return (
      <Text size="sm" className="py-6 text-center text-foreground-muted">
        No course activity recorded yet.
      </Text>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body-sm">
        <thead>
          <tr className="border-b border-border text-left text-foreground-muted">
            <th className="pb-2 pr-4 font-medium">#</th>
            <th className="pb-2 pr-4 font-medium">Course</th>
            <th className="pb-2 pr-4 font-medium">Enrollments</th>
            <th className="pb-2 pr-4 font-medium">Completions</th>
            <th className="pb-2 pr-4 font-medium">Completion rate</th>
            <th className="pb-2 font-medium">Avg progress</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course, index) => (
            <tr
              key={course.courseId}
              className="border-b border-border/50 transition-colors duration-fast last:border-0 hover:bg-background-subtle/50"
            >
              <td className="py-3 pr-4 tabular-nums text-foreground-muted">{index + 1}</td>
              <td className="max-w-[220px] truncate py-3 pr-4 font-medium text-foreground">
                {course.courseTitle}
              </td>
              <td className="py-3 pr-4 tabular-nums">{course.enrollments.toLocaleString()}</td>
              <td className="py-3 pr-4 tabular-nums">{course.completions.toLocaleString()}</td>
              <td className="py-3 pr-4 tabular-nums">{Math.round(course.completionRate)}%</td>
              <td className="min-w-[140px] py-3">
                <ProgressBar
                  value={course.avgProgressPct}
                  aria-label={`Average progress for ${course.courseTitle}`}
                  showValue
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
