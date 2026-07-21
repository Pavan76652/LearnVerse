import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Badge,
  Card,
  CardContent,
  Container,
  EmptyState,
  Heading,
  Skeleton,
  Text,
} from '@learnverse/ui';
import type { CatalogCourseSummary } from '@learnverse/types';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCourses } from '../../course-engine/hooks/use-courses';

interface CategoryBucket {
  slug: string;
  name: string;
  count: number;
}

/** Categories derived from published (API-visible) courses — no hardcoded catalog. */
export function CategoriesPage() {
  const { data, isLoading, isError, refetch } = useCourses({ limit: 100 });

  const categories = useMemo(() => {
    const items = (data?.items ?? []) as CatalogCourseSummary[];
    const map = new Map<string, CategoryBucket>();

    for (const course of items) {
      if (course.status !== 'published') continue;
      const slug = course.categorySlug;
      const name = course.categoryName;
      if (!slug || !name) continue;
      const existing = map.get(slug);
      if (existing) existing.count += 1;
      else map.set(slug, { slug, name, count: 1 });
    }

    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [data?.items]);

  return (
    <Container className="space-y-8 py-8">
      <div className="max-w-2xl">
        <Heading level={1}>Course categories</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Browse categories that currently have published courses.
        </Text>
      </div>

      {isError ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="Could not load categories"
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy aria-label="Loading categories">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-3 rounded-2xl border border-border/60 p-6">
              <Skeleton variant="text" width="50%" />
              <Skeleton variant="text" width="80%" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="No categories yet"
          description="Categories appear here when published courses are available."
          className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <motion.div
              key={category.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.3 }}
            >
              <Link to={`/courses?category=${category.slug}`} className="group block h-full">
                <Card className="h-full border-border bg-surface transition-colors hover:border-primary/40">
                  <CardContent className="flex h-full flex-col p-6">
                    <div className="mb-4 flex items-start justify-between">
                      <Text className="text-lg font-semibold text-foreground group-hover:text-primary">
                        {category.name}
                      </Text>
                      <Badge variant="secondary">
                        {category.count} {category.count === 1 ? 'course' : 'courses'}
                      </Badge>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 text-body-sm font-medium text-primary">
                      Browse category
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </Container>
  );
}
