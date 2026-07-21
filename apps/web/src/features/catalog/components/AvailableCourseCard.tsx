import { motion, useReducedMotion } from 'framer-motion';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  ProgressBar,
  Text,
} from '@learnverse/ui';
import type { CatalogCourseSummary } from '@learnverse/types';
import { BookOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface AvailableCourseCardProps {
  course: CatalogCourseSummary;
  progressPct?: number;
}

/** Published course card for the student catalog Available section. */
export function AvailableCourseCard({ course, progressPct = 0 }: AvailableCourseCardProps) {
  const reduceMotion = useReducedMotion();
  const hasProgress = progressPct > 0;
  const shortDescription =
    course.subtitle?.trim() ||
    course.description?.trim() ||
    'Start this course and build real skills at your own pace.';

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden border-border/70 bg-surface/80 shadow-sm transition-shadow hover:shadow-lv-lg">
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/20 via-secondary/10 to-background-subtle">
          {course.coverImageUrl ? (
            <img
              src={course.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-slow group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center" aria-hidden>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface/80 text-primary shadow-lv backdrop-blur">
                <BookOpen className="h-6 w-6" />
              </span>
            </div>
          )}
          {course.difficulty ? (
            <Badge variant="outline" className="absolute left-3 top-3 capitalize backdrop-blur bg-surface/85">
              {course.difficulty}
            </Badge>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col gap-4 pt-5">
          <div className="space-y-2">
            <h2 className="line-clamp-2 text-h4 font-semibold text-foreground">{course.title}</h2>
            <Text size="sm" className="line-clamp-2 leading-relaxed text-foreground-secondary">
              {shortDescription}
            </Text>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-border/60 bg-background-subtle/50 px-2.5 py-1.5 text-body-sm font-semibold tabular-nums text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-warning" aria-hidden />
              {course.xpReward.toLocaleString()} XP
            </span>
            {course.categoryName ? (
              <Text size="caption" className="text-foreground-muted">
                {course.categoryName}
              </Text>
            ) : null}
          </div>

          <div className="mt-auto space-y-2">
            <ProgressBar value={progressPct} label="Progress" showValue />
          </div>
        </CardContent>

        <CardFooter className="border-t border-border/60 bg-background-subtle/30 pt-4">
          <Button asChild className="w-full">
            <Link to={`/courses/${course.slug}`}>
              {hasProgress ? 'Continue' : 'Start Learning'}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.article>
  );
}
