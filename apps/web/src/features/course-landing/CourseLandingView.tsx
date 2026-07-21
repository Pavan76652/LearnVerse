import type { ReactNode } from 'react';
import type { CourseLandingDetail } from '@learnverse/types';
import { Badge, Button, Container, Heading, ProgressBar, Text } from '@learnverse/ui';
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock3,
  Gauge,
  Layers,
  Map,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CourseBrandMark } from './CourseBrandMark';
import { CourseJourneyRoadmap } from './CourseJourneyRoadmap';

export interface CourseLandingViewProps {
  course: CourseLandingDetail;
  progressPct?: number | null;
  isAuthenticated: boolean;
  isEnrolling?: boolean;
  onEnroll?: () => void;
  /** Next incomplete lesson — preferred Continue target. */
  resumeLessonId?: string | null;
  /** Hub path for module browsing (e.g. /learn/python). */
  modulesPath?: string | null;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return `${hours}h`;
}

function SectionShell({
  eyebrow,
  title,
  children,
  id,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-6" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="space-y-2">
        <Text size="caption" className="font-semibold uppercase tracking-[0.16em] text-foreground-muted">
          {eyebrow}
        </Text>
        <Heading level={2} id={id ? `${id}-title` : undefined} className="tracking-tight">
          {title}
        </Heading>
      </div>
      {children}
    </section>
  );
}

/** Premium CMS-driven course landing — works for every published course. */
export function CourseLandingView({
  course,
  progressPct,
  isAuthenticated,
  isEnrolling,
  onEnroll,
  resumeLessonId,
  modulesPath,
}: CourseLandingViewProps) {
  const reduceMotion = useReducedMotion();
  const continueId = resumeLessonId ?? course.firstLessonId;
  const fadeUp = reduceMotion
    ? undefined
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  const primaryCta = (() => {
    if (!continueId && !modulesPath) {
      return (
        <Button disabled className="h-12 min-w-[10rem] rounded-2xl px-6">
          Coming soon
        </Button>
      );
    }
    if (progressPct != null) {
      const to = continueId
        ? `/learn/lessons/${continueId}`
        : modulesPath ?? `/courses/${course.slug}`;
      return (
        <Button asChild className="h-12 min-w-[10rem] rounded-2xl px-6">
          <Link to={to}>
            <Play className="mr-2 h-4 w-4" aria-hidden />
            Continue learning
          </Link>
        </Button>
      );
    }
    if (isAuthenticated) {
      return (
        <Button
          className="h-12 min-w-[10rem] rounded-2xl px-6"
          onClick={onEnroll}
          disabled={isEnrolling}
          isLoading={isEnrolling}
        >
          Start learning
        </Button>
      );
    }
    return (
      <Button asChild className="h-12 min-w-[10rem] rounded-2xl px-6">
        <Link to="/login">Sign in to start</Link>
      </Button>
    );
  })();

  return (
    <div className="lv-course-landing min-h-[calc(100vh-3.5rem)] bg-background antialiased">
      <a
        href="#course-main"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-block focus:h-auto focus:w-auto focus:overflow-visible focus:whitespace-normal focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:shadow-lg"
      >
        Skip to course content
      </a>

      <header className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(14,165,233,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.06),transparent_48%)]"
        />
        {course.coverImageUrl ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-[0.12] lg:block"
            style={{
              backgroundImage: `url(${course.coverImageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ) : null}

        <Container className="relative grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center lg:gap-14 lg:py-20">
          <motion.div className="space-y-6 sm:space-y-7" {...fadeUp}>
            <div className="flex items-center gap-3">
              <CourseBrandMark iconKey={course.iconKey} className="h-12 w-12 sm:h-14 sm:w-14" />
              {course.categoryName ? (
                <Badge variant="secondary" className="rounded-full">
                  {course.categoryName}
                </Badge>
              ) : null}
            </div>

            <div className="space-y-3">
              <Heading
                level={1}
                className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
              >
                {course.title}
              </Heading>
              {course.subtitle || course.description ? (
                <Text className="max-w-xl text-base leading-relaxed text-foreground-secondary sm:text-lg">
                  {course.subtitle ?? course.description}
                </Text>
              ) : null}
            </div>

            <ul className="flex flex-wrap gap-2" aria-label="Course details">
              {course.difficulty ? (
                <li>
                  <Badge variant="outline" className="gap-1.5 capitalize">
                    <Gauge className="h-3.5 w-3.5 text-sky-600" aria-hidden />
                    {course.difficulty}
                  </Badge>
                </li>
              ) : null}
              {course.estimatedMinutes > 0 ? (
                <li>
                  <Badge variant="outline" className="gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                    {formatDuration(course.estimatedMinutes)}
                  </Badge>
                </li>
              ) : null}
              <li>
                <Badge variant="outline" className="gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-sky-600" aria-hidden />
                  {course.lessonCount} lessons
                </Badge>
              </li>
            </ul>

            {progressPct != null ? (
              <div className="max-w-md space-y-2">
                <ProgressBar value={progressPct} label="Your progress" showValue />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {primaryCta}
              {modulesPath ? (
                <Button asChild variant="outline" className="h-12 rounded-2xl px-5">
                  <Link to={modulesPath}>
                    <Map className="mr-2 h-4 w-4" aria-hidden />
                    Browse modules
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="ghost" className="h-12 rounded-2xl px-4">
                <Link to="/courses">All courses</Link>
              </Button>
            </div>
          </motion.div>

          <motion.aside
            className="relative hidden min-h-[300px] lg:block"
            aria-label="Course snapshot"
            {...(fadeUp
              ? { ...fadeUp, transition: { ...fadeUp.transition, delay: 0.08 } }
              : {})}
          >
            <div className="absolute inset-0 rounded-[2rem] border border-border/50 bg-gradient-to-br from-sky-500/12 via-surface to-emerald-500/10 shadow-sm" />
            <div className="absolute inset-5 flex flex-col justify-between rounded-[1.5rem] border border-white/50 bg-background/60 p-6 backdrop-blur-xl sm:inset-6">
              <div className="space-y-4">
                <CourseBrandMark iconKey={course.iconKey} className="h-10 w-10" />
                <div>
                  <Text
                    size="caption"
                    className="font-semibold uppercase tracking-[0.16em] text-foreground-muted"
                  >
                    At a glance
                  </Text>
                  <Text className="mt-2 text-2xl font-semibold tracking-tight">
                    {course.moduleCount} modules
                  </Text>
                  <Text size="sm" className="mt-1 text-foreground-secondary">
                    A clear path from first concepts to polished projects.
                  </Text>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/50 bg-background/50 px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-caption text-foreground-muted">
                    <Layers className="h-3.5 w-3.5" aria-hidden />
                    Modules
                  </dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{course.moduleCount}</dd>
                </div>
                <div className="rounded-xl border border-border/50 bg-background/50 px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-caption text-foreground-muted">
                    <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden />
                    XP
                  </dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">
                    +{course.xpReward.toLocaleString()}
                  </dd>
                </div>
                {course.certificateAvailable ? (
                  <div className="col-span-2 flex items-center gap-2 rounded-xl border border-border/50 bg-background/50 px-3 py-2.5">
                    <Award className="h-4 w-4 text-amber-600" aria-hidden />
                    <Text size="sm" className="font-medium">
                      Certificate on completion
                    </Text>
                  </div>
                ) : null}
              </dl>
            </div>
          </motion.aside>
        </Container>
      </header>

      <main id="course-main">
        <Container className="space-y-16 py-14 sm:space-y-20 sm:py-20">
          <SectionShell eyebrow="Path" title="Course journey" id="journey">
            <CourseJourneyRoadmap
              modules={course.modules}
              progressPct={progressPct}
              moduleHref={modulesPath ? (id) => `${modulesPath}#module-${id}` : undefined}
            />
          </SectionShell>

          {course.skills.length > 0 ? (
            <SectionShell eyebrow="Skills" title="Skills you will learn" id="skills">
              <ul className="flex flex-wrap gap-2.5">
                {course.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-border/70 bg-surface/80 px-4 py-2 text-sm text-foreground-secondary"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </SectionShell>
          ) : null}

          {course.careers.length > 0 ? (
            <SectionShell eyebrow="Outcomes" title="Career opportunities" id="outcomes">
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {course.careers.map((career) => (
                  <li
                    key={career}
                    className="flex items-start gap-3 rounded-2xl border border-border/60 bg-surface/70 px-4 py-4"
                  >
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden />
                    <Text size="sm" className="font-medium text-foreground">
                      {career}
                    </Text>
                  </li>
                ))}
              </ul>
            </SectionShell>
          ) : null}

          {course.projects.length > 0 ? (
            <SectionShell eyebrow="Build" title="Projects included" id="projects">
              <ul className="grid gap-3 md:grid-cols-2">
                {course.projects.map((project) => (
                  <li
                    key={project.id}
                    className="rounded-2xl border border-border/60 bg-surface/70 p-5"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <Badge variant="secondary" className="capitalize">
                        {project.kind}
                      </Badge>
                    </div>
                    <Text className="font-semibold tracking-tight">{project.title}</Text>
                    <Text size="sm" className="mt-1.5 leading-relaxed text-foreground-secondary">
                      {project.brief}
                    </Text>
                  </li>
                ))}
              </ul>
            </SectionShell>
          ) : null}

          {course.prerequisiteNotes.length > 0 || course.prerequisites.length > 0 ? (
            <SectionShell eyebrow="Before you begin" title="Prerequisites" id="prerequisites">
              <ul className="space-y-2.5">
                {course.prerequisiteNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    <Text size="sm" className="text-foreground-secondary">
                      {note}
                    </Text>
                  </li>
                ))}
                {course.prerequisites.map((prereq) => (
                  <li key={prereq.id} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden />
                    <Text size="sm" className="text-foreground-secondary">
                      Complete{' '}
                      <Link
                        to={`/courses/${prereq.slug}`}
                        className="font-medium text-sky-700 underline-offset-2 hover:underline"
                      >
                        {prereq.title}
                      </Link>
                    </Text>
                  </li>
                ))}
              </ul>
            </SectionShell>
          ) : null}

          {course.mentor ? (
            <SectionShell eyebrow="Guidance" title="Course instructor" id="instructor">
              <div className="flex flex-col gap-5 rounded-[1.5rem] border border-border/60 bg-surface/70 p-6 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sky-500/10 text-sky-700">
                  {course.mentor.avatarUrl ? (
                    <img
                      src={course.mentor.avatarUrl}
                      alt={`Photo of ${course.mentor.displayName}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Sparkles className="h-7 w-7" aria-hidden />
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <Text
                    size="caption"
                    className="font-semibold uppercase tracking-[0.14em] text-sky-700"
                  >
                    {course.mentor.title}
                  </Text>
                  <Text className="text-lg font-semibold tracking-tight">
                    {course.mentor.displayName}
                  </Text>
                  {course.mentor.blurb ? (
                    <Text size="sm" className="max-w-2xl leading-relaxed text-foreground-secondary">
                      {course.mentor.blurb}
                    </Text>
                  ) : null}
                </div>
              </div>
            </SectionShell>
          ) : null}

          <div className="flex flex-col gap-4 rounded-[1.5rem] border border-border/60 bg-gradient-to-r from-sky-500/10 via-surface to-emerald-500/10 px-6 py-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Text className="text-lg font-semibold tracking-tight">Ready when you are</Text>
              <Text size="sm" className="mt-1 text-foreground-secondary">
                {course.certificateAvailable
                  ? 'Earn XP as you go — and a certificate when you finish.'
                  : 'Earn XP as you progress through every module.'}
              </Text>
            </div>
            <div className="flex flex-wrap gap-3">{primaryCta}</div>
          </div>
        </Container>
      </main>
    </div>
  );
}
