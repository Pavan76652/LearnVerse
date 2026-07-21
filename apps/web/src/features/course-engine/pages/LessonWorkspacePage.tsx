import { useEffect, useMemo, useRef, useState } from 'react';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  toast,
} from '@learnverse/ui';
import type { BookmarkItem, LessonEngineWorkspace } from '@learnverse/types';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Lightbulb,
  Lock,
  NotebookPen,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { LessonEngineRenderer } from '../../ai-learning-engine';
import { AiTutorPanel } from '../../ai-tutor-engine';
import { BookmarksPanel } from '../../notes-revision';
import { NotesEditor } from '../../notes-revision/components/NotesEditor';
import { useNotes } from '../../notes-revision/hooks/use-notes-revision';
import { createBookmark } from '../../notes-revision/api/notes-revision-api';
import { getApiErrorMessage } from '../../../lib/api-client';
import { LessonLayout } from '../../../layouts';
import { addComment, updateLessonProgress } from '../api/courses-api';
import { CourseLearnSidebar } from '../components/CourseLearnSidebar';
import { LessonHero } from '../components/LessonHero';
import { LessonStoryMode } from '../components/LessonStoryMode';
import { ProcessInfographic, PyCharacter } from '../components/lesson-illustrations';
import {
  courseQueryKeys,
  useCourse,
  useCourseLessonProgress,
  useLessonWorkspace,
} from '../hooks/use-courses';
import { isMasterLessonOne, MasterLessonPlayer } from '../../master-lesson';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import { showXpGain } from '../../xp-engine';
import { buildLessonNavigation } from '../lesson-nav/buildLessonNavigation';
import { LessonBreadcrumbs } from '../lesson-nav/LessonBreadcrumbs';
import { LessonNavControls } from '../lesson-nav/LessonNavControls';
import { MobileLessonChecklist } from '../lesson-nav/MobileLessonChecklist';

type CourseNav = {
  slug: string;
  title?: string;
  modules: Array<{
    id: string;
    title: string;
    chapters: Array<{
      id: string;
      title: string;
      lessons: Array<{ id: string; title: string; estimatedMinutes?: number }>;
    }>;
  }>;
};

export function LessonWorkspacePage() {
  const { lessonId = '' } = useParams<{ lessonId: string }>();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useLessonWorkspace(lessonId);
  const workspace = data as LessonEngineWorkspace | undefined;
  const courseSlug = workspace?.courseSlug ?? 'python-complete';
  const courseQuery = useCourse(courseSlug);
  const courseNav = courseQuery.data as CourseNav | undefined;
  const progressQuery = useCourseLessonProgress(courseSlug);
  const lessonNotes = useNotes({ lessonId, isRevision: false });
  const revisionNotes = useNotes({ lessonId, isRevision: true });
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const readingProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [comment, setComment] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notesOpen, setNotesOpen] = useState(false);
  const notesPanelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(notesOpen, notesPanelRef);

  const progressMap = useMemo(() => {
    const map: Record<string, { status: string; completionPct: number }> = {};
    for (const item of progressQuery.data?.items ?? []) {
      map[item.lessonId] = { status: item.status, completionPct: item.completionPct };
    }
    return map;
  }, [progressQuery.data]);

  const nav = useMemo(
    () =>
      buildLessonNavigation(
        courseNav
          ? { slug: courseNav.slug ?? courseSlug, title: courseNav.title, modules: courseNav.modules }
          : undefined,
        lessonId,
        progressMap,
      ),
    [courseNav, courseSlug, lessonId, progressMap],
  );

  const breadcrumbs = useMemo(() => {
    const items = [...nav.breadcrumbs];
    if (items[0] && courseNav?.title) {
      items[0] = { ...items[0], label: courseNav.title };
    }
    return items;
  }, [nav.breadcrumbs, courseNav?.title]);

  const isLessonLocked = nav.statusById[lessonId] === 'locked';
  const nextIsLocked = Boolean(nav.next && nav.isLocked(nav.next.id));
  const currentModuleLessons =
    nav.modules.find((m) => m.id === nav.current?.moduleId)?.lessons ?? [];

  useEffect(() => {
    if (!notesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotesOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notesOpen]);

  if (isLoading) {
    return <PageLoadingState label="Loading lesson workspace…" />;
  }

  if (isError || !workspace) {
    return (
      <PageErrorState
        title="Lesson unavailable"
        message="This lesson could not be loaded. It may not exist or the API is offline."
        onRetry={() => void refetch()}
      />
    );
  }

  const currentLesson = workspace.lesson;
  const unlockedNextId = nav.nextUnlocked?.id ?? null;

  if (isMasterLessonOne(currentLesson) && !isLessonLocked) {
    return (
      <MasterLessonPlayer
        lessonId={lessonId}
        courseId={workspace.courseId}
        nextLessonId={unlockedNextId}
      />
    );
  }

  const handleAction = async (fn: () => Promise<unknown>, successMessage: string) => {
    try {
      await fn();
      toast.success(successMessage);
      await refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const invalidateProgress = async () => {
    await queryClient.invalidateQueries({ queryKey: courseQueryKeys.lessonProgress(courseSlug) });
  };

  const handleCompleteLesson = async () => {
    try {
      const result = await updateLessonProgress({
        lessonId,
        status: 'completed',
        completionPct: 100,
        timeSpentSeconds: 60,
      });
      if (result.xpAward) showXpGain(result.xpAward);
      toast.success('Lesson marked complete');
      await Promise.all([refetch(), invalidateProgress()]);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const existingNote = lessonNotes.data?.[0] ?? null;
  const existingRevision = revisionNotes.data?.[0] ?? null;
  const bookmarks = (workspace.bookmarks as BookmarkItem[]) ?? [];
  const moduleTitle = nav.current?.moduleTitle;

  const sidebar = courseNav?.modules?.length ? (
    <CourseLearnSidebar
      courseSlug={courseNav.slug ?? courseSlug}
      modules={courseNav.modules}
      open={sidebarOpen}
      onToggle={() => setSidebarOpen((o) => !o)}
      activeLessonId={lessonId}
      progressMap={progressMap}
    />
  ) : undefined;

  const stickyHeader = (
    <>
      <motion.div
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-primary/70"
        style={{ scaleX: readingProgress }}
        aria-hidden
      />
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <LessonBreadcrumbs items={breadcrumbs} />
          <div className="flex min-w-0 items-center gap-2">
            <Text size="sm" className="truncate font-medium">
              {currentLesson.title}
            </Text>
            {nav.currentIndex >= 0 ? (
              <Text size="sm" className="hidden shrink-0 text-foreground-muted sm:inline">
                · {nav.currentIndex + 1}/{nav.flat.length}
              </Text>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!isLessonLocked ? (
            <Button
              size="sm"
              variant="secondary"
              className="gap-1 transition-transform active:scale-95"
              onClick={() => void handleCompleteLesson()}
              aria-label="Mark lesson complete and earn XP"
            >
              <Trophy className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Complete</span>
            </Button>
          ) : null}
          {nav.prev ? (
            <Button
              asChild
              variant="ghost"
              size="sm"
              aria-label="Previous lesson"
              className="transition-transform active:scale-95"
            >
              <Link to={`/learn/lessons/${nav.prev.id}`}>
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden md:inline">Prev</span>
              </Link>
            </Button>
          ) : null}
          {nav.next && !nextIsLocked ? (
            <Button asChild size="sm" className="group gap-1 transition-transform active:scale-95">
              <Link to={`/learn/lessons/${nav.next.id}`}>
                <span className="hidden md:inline">Next</span>
                <span className="md:hidden">Next</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          ) : nav.next && nextIsLocked ? (
            <Button size="sm" variant="secondary" disabled className="gap-1">
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Locked</span>
            </Button>
          ) : (
            <Button asChild size="sm" variant="secondary" className="transition-transform active:scale-95">
              <Link to={`/courses/${courseSlug}`}>Finish</Link>
            </Button>
          )}
        </div>
      </div>
      <div className="h-1 w-full bg-background-subtle">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-sky-500 to-emerald-500"
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: nav.courseProgressPct / 100 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </>
  );

  const tutorAside = (
    <>
      <div className="mb-2 flex items-center gap-2 px-2 pt-1">
        <PyCharacter className="h-12 w-12 shrink-0" />
        <div>
          <Text size="label" className="text-foreground-muted">
            AI Tutor
          </Text>
          <Text size="sm" className="text-foreground-secondary">
            Py is here to help
          </Text>
        </div>
      </div>
      <AiTutorPanel
        title="Lesson tutor"
        courseId={workspace.courseId}
        lessonId={lessonId}
        lessonContext={`${currentLesson.title}. ${currentLesson.summary ?? ''}`}
      />
    </>
  );

  return (
    <>
      <LessonLayout sidebar={sidebar} stickyHeader={stickyHeader} aside={tutorAside}>
        <div className="space-y-4">
          <MobileLessonChecklist
            lessons={currentModuleLessons}
            activeLessonId={lessonId}
            statusById={nav.statusById}
            moduleTitle={moduleTitle}
          />

          {isLessonLocked ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-foreground-muted" />
                  Lesson locked
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Text className="text-foreground-secondary">
                  Finish the previous lessons in this course to unlock{' '}
                  <span className="font-medium text-foreground">{currentLesson.title}</span>.
                </Text>
                <div className="flex flex-wrap gap-2">
                  {nav.prev && !nav.isLocked(nav.prev.id) ? (
                    <Button asChild size="sm">
                      <Link to={`/learn/lessons/${nav.prev.id}`}>Go to previous lesson</Link>
                    </Button>
                  ) : null}
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/courses/${courseSlug}`}>Back to course</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <LessonHero
                title={currentLesson.title}
                summary={currentLesson.summary}
                courseSlug={courseSlug}
                courseTitle={courseNav?.title}
                moduleTitle={moduleTitle}
                estimatedMinutes={currentLesson.estimatedMinutes}
              />

              <Tabs defaultValue="content">
                <TabsList className="flex flex-wrap">
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="revision">Revision</TabsTrigger>
                  <TabsTrigger value="bookmarks">Bookmarks</TabsTrigger>
                  <TabsTrigger value="comments">Comments</TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-6">
                  <LessonStoryMode
                    lessonTitle={currentLesson.title}
                    topics={currentLesson.topics.map((t) => t.title)}
                  />

                  <div className="rounded-2xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                    <Text size="label" className="mb-5 block text-foreground-muted">
                      How this lesson works
                    </Text>
                    <ProcessInfographic
                      steps={[
                        {
                          icon: <BookOpen className="h-5 w-5" />,
                          title: 'Story',
                          caption: 'Meet the idea in real life',
                        },
                        {
                          icon: <Lightbulb className="h-5 w-5" />,
                          title: 'Learn',
                          caption: 'See how Python does it',
                        },
                        {
                          icon: <Code2 className="h-5 w-5" />,
                          title: 'Practice',
                          caption: 'Try it in the playground',
                        },
                        {
                          icon: <Trophy className="h-5 w-5" />,
                          title: 'Master',
                          caption: 'Bookmark, note, move on',
                        },
                      ]}
                    />
                  </div>

                  {workspace.sections.every((s) => s.blocks.length === 0) ? (
                    <Card>
                      <CardHeader>
                        <CardTitle>Content coming online</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Text className="text-foreground-secondary">
                          Interactive blocks for this lesson are not published yet. You can still practice
                          in the playground, ask the AI tutor, or continue from the Python path.
                        </Text>
                        <div className="flex flex-wrap gap-2">
                          <Link to="/playground/python">
                            <Button size="sm">Open playground</Button>
                          </Link>
                          <Link to="/ai-tutor">
                            <Button size="sm" variant="outline">
                              AI Tutor
                            </Button>
                          </Link>
                          <Link to="/learn/python">
                            <Button size="sm" variant="outline">
                              Python path
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <LessonEngineRenderer workspace={workspace} />
                  )}
                  {currentLesson.topics.map((topic) => (
                    <div key={topic.id} className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        className="transition-transform active:scale-95"
                        onClick={() =>
                          handleAction(
                            () => createBookmark({ lessonId: currentLesson.id, topicId: topic.id }),
                            'Bookmark added',
                          )
                        }
                      >
                        Bookmark {topic.title}
                      </Button>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="notes">
                  <Card>
                    <CardHeader>
                      <CardTitle>Lesson notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <NotesEditor
                        lessonId={lessonId}
                        courseId={workspace.courseId}
                        initialNote={existingNote}
                        onSaved={() => void lessonNotes.refetch()}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="revision">
                  <Card>
                    <CardHeader>
                      <CardTitle>Revision notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <NotesEditor
                        lessonId={lessonId}
                        courseId={workspace.courseId}
                        initialNote={existingRevision}
                        isRevision
                        onSaved={() => void revisionNotes.refetch()}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="bookmarks">
                  <BookmarksPanel bookmarks={bookmarks} />
                </TabsContent>

                <TabsContent value="comments" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Discussion</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Textarea
                        label="Add comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                      <Button
                        onClick={() =>
                          handleAction(
                            () => addComment({ lessonId: currentLesson.id, body: comment }),
                            'Comment posted',
                          )
                        }
                      >
                        Post Comment
                      </Button>
                      <div className="space-y-2">
                        {(
                          workspace.comments as Array<{
                            id: string;
                            body: string;
                            user: { displayName: string };
                          }>
                        ).map((item) => (
                          <div key={item.id} className="rounded-lv border border-border p-3">
                            <Text size="label">{item.user.displayName}</Text>
                            <Text size="sm">{item.body}</Text>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}

          <div className="border-t border-border pt-6">
            <LessonNavControls
              prev={nav.prev}
              next={nav.next}
              nextUnlocked={nav.nextUnlocked}
              courseProgressPct={nav.courseProgressPct}
              moduleProgressPct={nav.moduleProgressPct}
              courseSlug={courseSlug}
              isNextLocked={nextIsLocked}
            />
          </div>
        </div>
      </LessonLayout>

      <button
        type="button"
        onClick={() => setNotesOpen(true)}
        aria-label="Open quick notes"
        className="lv-focus-ring fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
      >
        <NotebookPen className="h-5 w-5" aria-hidden />
      </button>

      <AnimatePresence>
        {notesOpen ? (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotesOpen(false)}
            role="presentation"
          >
            <motion.div
              ref={notesPanelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Quick notes"
              initial={reduceMotion ? { opacity: 0 } : { x: 420, opacity: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { x: 420, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border bg-background shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <NotebookPen className="h-4 w-4 text-primary" />
                  <Text className="font-semibold">Quick notes</Text>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setNotesOpen(false)}
                  aria-label="Close notes"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <NotesEditor
                  lessonId={lessonId}
                  courseId={workspace.courseId}
                  initialNote={existingNote}
                  onSaved={() => void lessonNotes.refetch()}
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
