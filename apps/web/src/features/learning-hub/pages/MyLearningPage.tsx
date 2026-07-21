import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  ProgressBar,
  Text,
} from '@learnverse/ui';
import type { CourseSummary, EnrollmentSummary } from '@learnverse/types';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCourses, useMyEnrollments } from '../../course-engine/hooks/use-courses';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';

export function MyLearningPage() {
  const enrollmentsQuery = useMyEnrollments();
  const coursesQuery = useCourses({ limit: 100 });

  const courseMap = useMemo(() => {
    const map = new Map<string, CourseSummary>();
    for (const course of coursesQuery.data?.items ?? []) {
      // Catalog API already filters by student-visible statuses (Published for V1).
      map.set(course.id, course);
    }
    return map;
  }, [coursesQuery.data?.items]);

  const isLoading = enrollmentsQuery.isLoading || coursesQuery.isLoading;
  const isError = enrollmentsQuery.isError || coursesQuery.isError;
  const enrollments = ((enrollmentsQuery.data ?? []) as EnrollmentSummary[]).filter((enrollment) =>
    courseMap.has(enrollment.courseId),
  );
  const hasContent = enrollments.length > 0;

  if (isLoading) {
    return <PageLoadingState label="Loading your learning…" />;
  }

  if (isError && !hasContent) {
    return (
      <PageErrorState
        title="Could not load your learning"
        message="We could not load enrollments or courses. Check your connection and try again."
        onRetry={() => {
          void enrollmentsQuery.refetch();
          void coursesQuery.refetch();
        }}
      />
    );
  }

  return (
    <Container className="space-y-8 py-8">
      <div>
        <Heading level={1}>My learning</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Continue where you left off across your enrolled courses.
        </Text>
      </div>

      {!hasContent ? (
        <Card className="border-border bg-surface">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <BookOpen className="mb-4 h-12 w-12 text-foreground-muted" />
            <Heading level={3} className="mb-2">
              No courses in progress
            </Heading>
            <Text className="mb-6 max-w-md text-foreground-muted">
              Enroll in a course to track your progress, earn XP, and unlock certificates.
            </Text>
            <Button asChild>
              <Link to="/courses">Browse courses</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-4">
          <Heading level={2}>Enrolled courses</Heading>
          <div className="grid gap-4 md:grid-cols-2">
            {enrollments.map((enrollment, index) => {
              const course = courseMap.get(enrollment.courseId);
              if (!course) return null;
              return (
                <EnrollmentCard
                  key={enrollment.id}
                  title={course.title}
                  subtitle={course.subtitle}
                  slug={course.slug}
                  progressPct={enrollment.progressPct}
                  status={enrollment.status}
                  index={index}
                />
              );
            })}
          </div>
        </section>
      )}
    </Container>
  );
}

function EnrollmentCard({
  title,
  subtitle,
  slug,
  progressPct,
  status,
  index,
}: {
  title: string;
  subtitle: string | null;
  slug: string;
  progressPct: number;
  status: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
    >
      <Card className="border-border bg-surface">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2">{title}</CardTitle>
            <Badge variant={status === 'completed' ? 'success' : 'secondary'} className="capitalize">
              {status.replace('_', ' ')}
            </Badge>
          </div>
          {subtitle ? (
            <Text size="sm" className="text-foreground-muted">{subtitle}</Text>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <ProgressBar value={progressPct} label="Progress" showValue />
          <Button asChild className="w-full">
            <Link to={`/courses/${slug}`}>Continue</Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
