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
  EmptyState,
  Heading,
  Skeleton,
  Text,
} from '@learnverse/ui';
import type { CatalogCourseSummary } from '@learnverse/types';
import { BookOpen, FolderKanban, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCourses } from '../../course-engine/hooks/use-courses';

/** Projects hub — lists published courses from the API (status-driven). */
export function ProjectsPage() {
  const { data, isLoading, isError, refetch } = useCourses({ limit: 100 });

  const publishedCourses = useMemo(() => {
    const items = (data?.items ?? []) as CatalogCourseSummary[];
    return items.filter((course) => course.status === 'published');
  }, [data?.items]);

  return (
    <Container className="space-y-10 py-8">
      <div>
        <Heading level={1}>Projects</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Hands-on work from published courses — build real skills alongside your learning path.
        </Text>
      </div>

      <section className="space-y-4">
        <Heading level={2}>Courses with projects</Heading>

        {isError ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="Could not load courses"
            description="Check your connection and try again."
            action={
              <button
                type="button"
                onClick={() => void refetch()}
                className="lv-focus-ring mt-2 rounded-lv bg-primary px-4 py-2 text-body-sm font-medium text-primary-foreground"
              >
                Retry
              </button>
            }
            className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
          />
        ) : isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy aria-label="Loading courses">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-border/60 p-4">
                <Skeleton variant="rectangular" height={80} />
                <Skeleton variant="text" width="70%" />
                <Skeleton variant="text" width="90%" />
              </div>
            ))}
          </div>
        ) : publishedCourses.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-7 w-7" />}
            title="No published courses yet"
            description="Project courses will appear here when they are published."
            className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publishedCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
              >
                <Card className="flex h-full flex-col border-border bg-surface">
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                    {course.subtitle ? (
                      <Text size="sm" className="text-foreground-muted">
                        {course.subtitle}
                      </Text>
                    ) : null}
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                      {course.difficulty ? (
                        <Badge variant="outline" className="gap-1 capitalize">
                          {course.difficulty}
                        </Badge>
                      ) : null}
                      <Badge variant="secondary" className="gap-1">
                        <FolderKanban className="h-3 w-3" />
                        {course.lessonCount} lessons
                      </Badge>
                    </div>
                    {course.description ? (
                      <Text size="sm" className="line-clamp-2 text-foreground-muted">
                        {course.description}
                      </Text>
                    ) : null}
                    <Button asChild className="mt-auto w-full">
                      <Link to={`/courses/${course.slug}`}>View course</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section>
        <Card className="border-border bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-primary" />
              Active learning projects
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Text className="text-foreground-secondary">
              Use the code playground to experiment, prototype mini-projects, and run Python snippets
              alongside your course work.
            </Text>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/playground">Open playground</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/playground/python">Python playground</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </Container>
  );
}
