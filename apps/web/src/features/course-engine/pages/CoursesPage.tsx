import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import {
  Container,
  EmptyState,
  Heading,
  Input,
  Skeleton,
  Text,
  toast,
} from '@learnverse/ui';
import type { CatalogCourseSummary } from '@learnverse/types';
import { BookOpen, Search } from 'lucide-react';
import { AvailableCourseCard } from '../../catalog/components/AvailableCourseCard';
import { ComingSoonCourseCard } from '../../catalog/components/ComingSoonCourseCard';
import { getCourseProgressPct } from '../../catalog/lib/catalog-progress';
import { useCourses, useMyEnrollments } from '../hooks/use-courses';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

/**
 * Student course catalog — driven entirely by API course status.
 * With published_only platform mode, only Published courses appear.
 * Coming Soon section renders only when the API returns coming_soon items.
 */
export function CoursesPage() {
  useDocumentTitle('Courses');
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') ?? '';
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const { data, isLoading, isError, refetch } = useCourses({
    search: search || undefined,
    limit: 100,
  });
  const enrollmentsQuery = useMyEnrollments();

  const progressByCourseId = useMemo(() => {
    const items =
      (enrollmentsQuery.data as Array<{ courseId: string; progressPct: number }> | undefined) ?? [];
    return new Map(items.map((e) => [e.courseId, e.progressPct]));
  }, [enrollmentsQuery.data]);

  const { available, comingSoon } = useMemo(() => {
    const items = (data?.items ?? []) as CatalogCourseSummary[];
    const published: CatalogCourseSummary[] = [];
    const soon: CatalogCourseSummary[] = [];

    for (const course of items) {
      if (category && course.categorySlug !== category) continue;
      if (course.status === 'published') published.push(course);
      else if (course.status === 'coming_soon') soon.push(course);
    }

    return { available: published, comingSoon: soon };
  }, [data?.items, category]);

  const onSearch = (value: string) => {
    setSearch(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const resolveProgress = (course: CatalogCourseSummary) => {
    const apiPct = progressByCourseId.get(course.id);
    if (typeof apiPct === 'number') return apiPct;
    const lessons = Math.max(course.lessonCount, 1);
    return getCourseProgressPct(course.slug, lessons);
  };

  return (
    <>
      <Container className="py-10 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 max-w-2xl space-y-3"
        >
          <Heading level={1}>Courses</Heading>
          <Text size="body" className="text-foreground-secondary leading-relaxed">
            Start learning with published courses. New paths appear here when they go live.
          </Text>
        </motion.div>

        <div className="mb-10 max-w-md space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search courses"
              aria-label="Search courses"
              className="pl-9"
            />
          </div>
          {category ? (
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('category');
                setSearchParams(next, { replace: true });
              }}
              className="lv-focus-ring text-caption text-primary hover:underline"
            >
              Clear category filter
            </button>
          ) : null}
        </div>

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
          <div className="space-y-12" aria-busy aria-label="Loading courses">
            <section className="space-y-6">
              <Skeleton variant="text" width="40%" height={28} />
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="space-y-3 rounded-2xl border border-border/60 p-3">
                    <Skeleton variant="rectangular" height={180} />
                    <Skeleton variant="text" width="70%" />
                    <Skeleton variant="text" width="90%" />
                    <Skeleton variant="rectangular" height={40} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-16">
            <section aria-labelledby="available-courses-heading" className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <Heading level={2} id="available-courses-heading" className="text-h3">
                    Available Courses
                  </Heading>
                  <Text size="sm" className="mt-1 text-foreground-secondary">
                    Published courses you can start or continue today.
                  </Text>
                </div>
                <Text size="caption" className="text-foreground-muted">
                  {available.length.toLocaleString()}{' '}
                  {available.length === 1 ? 'course' : 'courses'}
                </Text>
              </div>

              {available.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="h-7 w-7" />}
                  title="No available courses yet"
                  description={
                    search
                      ? 'Try another search.'
                      : 'Published courses will appear here when they go live.'
                  }
                  className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
                />
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {available.map((course) => (
                    <AvailableCourseCard
                      key={course.id}
                      course={course}
                      progressPct={resolveProgress(course)}
                    />
                  ))}
                </div>
              )}
            </section>

            {comingSoon.length > 0 ? (
              <section aria-labelledby="coming-soon-heading" className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <Heading level={2} id="coming-soon-heading" className="text-h3">
                      Coming Soon
                    </Heading>
                    <Text size="sm" className="mt-1 text-foreground-secondary">
                      Upcoming courses — get notified when they launch.
                    </Text>
                  </div>
                  <Text size="caption" className="text-foreground-muted">
                    {comingSoon.length.toLocaleString()}{' '}
                    {comingSoon.length === 1 ? 'course' : 'courses'}
                  </Text>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {comingSoon.map((course) => (
                    <ComingSoonCourseCard
                      key={course.id}
                      course={course}
                      onNotifyChange={(_id, enabled) => {
                        toast.success(
                          enabled
                            ? 'You will be notified when this course launches.'
                            : 'Notifications turned off for this course.',
                        );
                      }}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </Container>
    </>
  );
}
