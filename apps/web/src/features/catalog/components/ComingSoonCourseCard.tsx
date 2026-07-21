import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  Text,
  cn,
} from '@learnverse/ui';
import type { CatalogCourseSummary } from '@learnverse/types';
import { Bell, BellOff, BookOpen, CalendarClock } from 'lucide-react';
import { isCourseNotifyEnabled, toggleCourseNotify } from '../lib/course-notify';

export interface ComingSoonCourseCardProps {
  course: CatalogCourseSummary;
  onNotifyChange?: (courseId: string, enabled: boolean) => void;
}

function formatRelease(date: string | null): string {
  if (!date) return 'Release date TBA';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      year: 'numeric',
    }).format(new Date(date));
  } catch {
    return 'Release date TBA';
  }
}

/** Teaser card for Coming Soon catalog courses — no learning access. */
export function ComingSoonCourseCard({ course, onNotifyChange }: ComingSoonCourseCardProps) {
  const reduceMotion = useReducedMotion();
  const [notified, setNotified] = useState(() => isCourseNotifyEnabled(course.id));
  const shortDescription =
    course.subtitle?.trim() ||
    course.description?.trim() ||
    'A new learning path is on the way. Get notified when it launches.';

  const handleNotify = () => {
    const next = toggleCourseNotify(course.id);
    setNotified(next);
    onNotifyChange?.(course.id, next);
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden border-border/70 bg-surface/80 shadow-sm">
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-warning/20 via-secondary/10 to-background-subtle">
          {course.coverImageUrl ? (
            <img
              src={course.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-90 transition-transform duration-slow group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center" aria-hidden>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface/80 text-warning shadow-lv backdrop-blur">
                <BookOpen className="h-6 w-6" />
              </span>
            </div>
          )}
          <Badge variant="warning" className="absolute left-3 top-3 backdrop-blur">
            Coming Soon
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 pt-5">
          <h2 className="line-clamp-2 text-h4 font-semibold text-foreground">{course.title}</h2>
          <Text size="sm" className="line-clamp-3 min-h-[3.75rem] leading-relaxed text-foreground-secondary">
            {shortDescription}
          </Text>
          <div className="mt-auto flex items-center gap-2 text-foreground-muted">
            <CalendarClock className="h-4 w-4 shrink-0" aria-hidden />
            <Text size="sm" className="text-foreground-secondary">
              Estimated release · {formatRelease(course.estimatedReleaseAt)}
            </Text>
          </div>
        </CardContent>

        <CardFooter className="border-t border-border/60 bg-background-subtle/30 pt-4">
          <Button
            className="w-full"
            variant={notified ? 'outline' : 'secondary'}
            onClick={handleNotify}
            aria-pressed={notified}
          >
            {notified ? (
              <>
                <BellOff className={cn('h-4 w-4')} />
                <span className="ml-2">Notifications on</span>
              </>
            ) : (
              <>
                <Bell className="h-4 w-4" />
                <span className="ml-2">Notify Me</span>
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </motion.article>
  );
}
