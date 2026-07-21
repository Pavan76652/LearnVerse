import { useEffect, useMemo } from 'react';
import { toast } from '@learnverse/ui';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import {
  useCourse,
  useCourseLanding,
  useCourseLessonProgress,
  useEnrollInCourse,
  useMyEnrollments,
} from '../hooks/use-courses';
import { CourseLandingView } from '../../course-landing';
import {
  findResumeLessonId,
} from '../lesson-nav/findResumeLessonId';
import { prefetchRoute } from '../../../app/router/prefetch';

const PYTHON_MODULES_PATH = '/learn/python';

type CourseTree = {
  modules: Array<{
    chapters: Array<{
      lessons: Array<{ id: string }>;
    }>;
  }>;
};

/**
 * Public course landing for any published CMS course.
 * Data comes from GET /courses/:slug/landing — no hardcoded course content.
 */
export function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? '';
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: course, isLoading, isError, refetch } = useCourseLanding(slug);
  const courseTreeQuery = useCourse(isAuthenticated ? slug : '');
  const enrollMutation = useEnrollInCourse();
  const enrollmentsQuery = useMyEnrollments();
  const progressQuery = useCourseLessonProgress(slug);

  useDocumentTitle(course?.title ?? 'Course');

  useEffect(() => {
    if (slug === 'python-complete') prefetchRoute(PYTHON_MODULES_PATH);
  }, [slug]);

  const enrollment = useMemo(() => {
    if (!course?.id) return null;
    const items =
      (enrollmentsQuery.data as Array<{ courseId: string; progressPct: number }> | undefined) ?? [];
    return items.find((e) => e.courseId === course.id) ?? null;
  }, [course?.id, enrollmentsQuery.data]);

  const progressMap = useMemo(() => {
    const map: Record<string, { status: string; completionPct: number }> = {};
    for (const item of progressQuery.data?.items ?? []) {
      map[item.lessonId] = { status: item.status, completionPct: item.completionPct };
    }
    return map;
  }, [progressQuery.data]);

  const resumeLessonId = useMemo(() => {
    if (!enrollment) return null;
    const tree = courseTreeQuery.data as CourseTree | undefined;
    const flat =
      tree?.modules?.flatMap((m) => m.chapters.flatMap((ch) => ch.lessons)) ??
      (course?.firstLessonId ? [{ id: course.firstLessonId }] : []);
    return findResumeLessonId(flat, progressMap, course?.firstLessonId ?? null);
  }, [enrollment, courseTreeQuery.data, progressMap, course?.firstLessonId]);

  const modulesPath = slug === 'python-complete' ? PYTHON_MODULES_PATH : null;

  const handleEnroll = async () => {
    if (!course?.id) return;
    try {
      await enrollMutation.mutateAsync(course.id);
      toast.success('Enrolled — start learning!');
      if (modulesPath) {
        prefetchRoute(modulesPath);
        void navigate(modulesPath);
      } else if (course.firstLessonId) {
        void navigate(`/learn/lessons/${course.firstLessonId}`);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isLoading) {
    return <PageLoadingState label="Loading course…" />;
  }

  if (isError || !course) {
    return (
      <PageErrorState
        title="Course not available"
        message="This course is not published yet, or could not be loaded."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <CourseLandingView
      course={course}
      progressPct={enrollment?.progressPct ?? null}
      isAuthenticated={isAuthenticated}
      isEnrolling={enrollMutation.isPending}
      onEnroll={() => void handleEnroll()}
      resumeLessonId={resumeLessonId}
      modulesPath={modulesPath}
    />
  );
}
