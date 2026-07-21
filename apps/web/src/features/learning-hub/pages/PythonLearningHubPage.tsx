import { Badge, Button, Container, Heading, ProgressBar, Text } from '@learnverse/ui';
import { BookOpen, Map, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { useAuth } from '../../auth/hooks/useAuth';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import { PythonModuleNavigation } from '../../curriculum/components/PythonModuleNavigation';
import {
  useModuleProgress,
  usePythonCompleteStructure,
} from '../../curriculum/hooks/use-curriculum';
import { useCourseLessonProgress } from '../../course-engine/hooks/use-courses';
import {
  findResumeLessonId,
  flattenModuleLessons,
} from '../../course-engine/lesson-nav/findResumeLessonId';
import { CourseBrandMark } from '../../course-landing/CourseBrandMark';
import { prefetchRoute } from '../../../app/router/prefetch';

/**
 * Python module navigation hub — CMS-driven module cards only.
 * No lesson content rendering here.
 */
export function PythonLearningHubPage() {
  useDocumentTitle('Python Modules');
  const { isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();
  const structureQuery = usePythonCompleteStructure();
  const progressQuery = useModuleProgress(isAuthenticated);
  const lessonProgressQuery = useCourseLessonProgress('python-complete');

  const structure = structureQuery.data;
  const progress = progressQuery.data;

  useEffect(() => {
    prefetchRoute('/courses/python-complete');
  }, []);

  const progressByLesson = useMemo(() => {
    const map: Record<string, { status: string; completionPct: number }> = {};
    for (const item of lessonProgressQuery.data?.items ?? []) {
      map[item.lessonId] = { status: item.status, completionPct: item.completionPct };
    }
    return map;
  }, [lessonProgressQuery.data]);

  const overallPct = useMemo(() => {
    if (!progress?.length) return 0;
    const total = progress.reduce((s, m) => s + m.totalLessons, 0);
    const done = progress.reduce((s, m) => s + m.completedLessons, 0);
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [progress]);

  const resumeLessonId = useMemo(() => {
    if (!structure?.modules) return null;
    const flat = flattenModuleLessons(structure.modules);
    return findResumeLessonId(flat, progressByLesson, structure.modules[0]?.lessons[0]?.id ?? null);
  }, [structure, progressByLesson]);

  const completedCount = useMemo(() => {
    if (!progress?.length) return 0;
    return progress.reduce((s, m) => s + m.completedLessons, 0);
  }, [progress]);

  if (structureQuery.isLoading) {
    return <PageLoadingState label="Loading modules…" />;
  }

  if (structureQuery.isError || !structure) {
    return (
      <PageErrorState
        title="Modules unavailable"
        message="Could not load the Python curriculum structure."
        onRetry={() => void structureQuery.refetch()}
      />
    );
  }

  const fade = reduceMotion
    ? undefined
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <Container className="space-y-10 pb-24 pt-8 sm:space-y-12 sm:pb-12 sm:py-12">
      <motion.header className="space-y-6" {...fade}>
        <div className="flex flex-wrap items-center gap-3">
          <CourseBrandMark iconKey="python" className="h-11 w-11" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{structure.course.title}</Badge>
            <Badge variant="outline" className="gap-1.5">
              <BookOpen className="h-3 w-3" aria-hidden />
              {structure.course.totalModules} modules · {structure.course.totalLessons} lessons
            </Badge>
          </div>
        </div>

        <div className="max-w-2xl space-y-2">
          <Heading level={1} className="text-3xl tracking-tight sm:text-4xl">
            {structure.course.title}
          </Heading>
          {structure.course.subtitle ? (
            <Text className="text-base leading-relaxed text-foreground-secondary sm:text-lg">
              {structure.course.subtitle}
            </Text>
          ) : (
            <Text className="text-base leading-relaxed text-foreground-secondary sm:text-lg">
              Navigate every module, track what you’ve finished, and continue from where you left off.
            </Text>
          )}
        </div>

        {isAuthenticated ? (
          <div className="max-w-md space-y-2">
            <ProgressBar value={overallPct} label="Course progress" showValue />
            <Text size="caption" className="text-foreground-muted">
              {completedCount} of {structure.course.totalLessons} lessons complete
            </Text>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          {resumeLessonId && !resumeLessonId.startsWith('planned-') ? (
            <Button asChild className="gap-2">
              <Link to={`/learn/lessons/${resumeLessonId}`}>
                <Play className="h-4 w-4" aria-hidden />
                {overallPct > 0 ? 'Continue learning' : 'Start Module 1'}
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" className="gap-2">
            <Link to="/courses/python-complete">
              <Map className="h-4 w-4" aria-hidden />
              Course overview
            </Link>
          </Button>
        </div>
      </motion.header>

      <section aria-labelledby="all-modules-heading" className="space-y-5">
        <div>
          <Heading level={2} id="all-modules-heading" className="tracking-tight">
            All modules
          </Heading>
          <Text size="sm" className="mt-1.5 leading-relaxed text-foreground-secondary">
            Expand a module to browse its lessons. Completed lessons stay open; later ones unlock in
            order.
          </Text>
        </div>
        <PythonModuleNavigation
          modules={structure.modules}
          progress={progress}
          progressByLesson={progressByLesson}
          resumeLessonId={resumeLessonId}
        />
      </section>

      {/* Sticky mobile continue */}
      {resumeLessonId && !resumeLessonId.startsWith('planned-') ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/90 p-3 backdrop-blur-xl sm:hidden">
          <Button asChild className="w-full gap-2">
            <Link to={`/learn/lessons/${resumeLessonId}`}>
              <Play className="h-4 w-4" aria-hidden />
              {overallPct > 0 ? 'Continue learning' : 'Start learning'}
            </Link>
          </Button>
        </div>
      ) : null}
    </Container>
  );
}
