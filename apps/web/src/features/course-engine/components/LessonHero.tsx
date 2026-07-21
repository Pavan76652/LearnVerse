import { Badge, Button, ProgressBar, Text } from '@learnverse/ui';
import { Clock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { LessonHeroIllustration } from './lesson-illustrations';

interface LessonHeroProps {
  title: string;
  summary?: string | null;
  moduleTitle?: string;
  courseSlug?: string;
  courseTitle?: string;
  estimatedMinutes?: number;
  level?: string;
  progressPct?: number;
  /** Disables navigation when rendered from the admin live preview. */
  previewMode?: boolean;
}

export function LessonHero({
  title,
  summary,
  moduleTitle,
  courseSlug = 'python-complete',
  courseTitle,
  estimatedMinutes,
  level,
  progressPct,
  previewMode = false,
}: LessonHeroProps) {
  const reduceMotion = useReducedMotion();
  const brandLabel = courseTitle ?? (courseSlug === 'python-complete' ? 'Python Complete' : 'Course');
  const modulesPath = courseSlug === 'python-complete' ? '/learn/python' : `/courses/${courseSlug}`;

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#1e3a5f]/40 via-surface to-background p-6 sm:p-8"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-4 bottom-0 top-0 hidden w-64 items-center md:flex" aria-hidden>
        <LessonHeroIllustration className="h-full w-full opacity-90" />
      </div>
      <div className="relative space-y-4 md:pr-60">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" aria-hidden /> {brandLabel}
          </Badge>
          {level ? <Badge variant="outline">{level}</Badge> : null}
          {moduleTitle ? <Badge variant="outline">{moduleTitle}</Badge> : null}
          {estimatedMinutes ? (
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" aria-hidden /> ~{estimatedMinutes} min
            </Badge>
          ) : null}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {summary ? (
          <Text className="max-w-2xl leading-relaxed text-foreground-secondary">{summary}</Text>
        ) : null}
        {typeof progressPct === 'number' ? (
          <div className="max-w-sm">
            <ProgressBar value={progressPct} label="Lesson progress" showValue />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          {previewMode ? (
            <>
              <Button variant="outline" size="sm" disabled>Course overview</Button>
              <Button variant="outline" size="sm" disabled>Modules</Button>
              <Button variant="outline" size="sm" disabled>Full playground</Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline" size="sm">
                <Link to={`/courses/${courseSlug}`}>Course overview</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to={modulesPath}>Modules</Link>
              </Button>
              {courseSlug === 'python-complete' ? (
                <Button asChild variant="outline" size="sm">
                  <Link to="/playground/python">Full playground</Link>
                </Button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </motion.section>
  );
}
