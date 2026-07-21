import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminLessonSummary } from '@learnverse/types';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Pagination,
  Skeleton,
  Text,
  toast,
} from '@learnverse/ui';
import {
  BookOpen,
  Copy,
  FileEdit,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api-client';
import { AdminPageHeader } from '../../admin-panel';
import { PageErrorState } from '../../app-shell/PageStates';
import {
  createLesson,
  deleteLesson,
  duplicateLesson,
  listAdminCourses,
  listAdminLessons,
} from '../../course-engine/api/courses-api';
import { useCourseWorkspace } from '../hooks/use-cms';

const PAGE_SIZE = 12;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function AdminLessonsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | 'draft' | 'published'>('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminLessonSummary | null>(null);
  const [courseId, setCourseId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(15);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timeout = globalThis.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => globalThis.clearTimeout(timeout);
  }, [searchInput]);

  const lessonsQuery = useQuery({
    queryKey: ['admin-lessons', page, search, status],
    queryFn: () =>
      listAdminLessons({
        page,
        limit: PAGE_SIZE,
        ...(search ? { search } : {}),
        ...(status ? { status } : {}),
      }),
  });
  const coursesQuery = useQuery({
    queryKey: ['admin-courses', 'lesson-create'],
    queryFn: () => listAdminCourses({ page: 1, limit: 100 }),
    enabled: createOpen,
  });
  const courseQuery = useCourseWorkspace(courseId);

  const chapters = useMemo(
    () =>
      (courseQuery.data?.modules ?? []).flatMap((module) =>
        module.chapters.map((chapter) => ({
          id: chapter.id,
          label: `${module.title} / ${chapter.title}`,
          lessonCount: chapter.lessons.length,
        })),
      ),
    [courseQuery.data],
  );

  const resetCreate = () => {
    setCourseId('');
    setChapterId('');
    setTitle('');
    setSlug('');
    setSummary('');
    setEstimatedMinutes(15);
  };

  const handleCreate = async () => {
    if (!courseId || !chapterId || !title.trim() || !slug.trim()) {
      toast.error('Course, chapter, title, and slug are required');
      return;
    }
    setBusy(true);
    try {
      const chapter = chapters.find((item) => item.id === chapterId);
      const lesson = (await createLesson(courseId, {
        chapterId,
        title: title.trim(),
        slug: slug.trim(),
        summary: summary.trim(),
        estimatedMinutes,
        revisionEnabled: true,
        sortOrder: chapter?.lessonCount ?? 0,
      })) as { id: string };
      toast.success('Lesson created with reusable sections');
      setCreateOpen(false);
      resetCreate();
      await queryClient.invalidateQueries({ queryKey: ['admin-lessons'] });
      void navigate(`/admin/courses/${courseId}/lessons/${lesson.id}/builder`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (lesson: AdminLessonSummary) => {
    try {
      const copy = await duplicateLesson(lesson.id);
      toast.success('Lesson duplicated as draft');
      await queryClient.invalidateQueries({ queryKey: ['admin-lessons'] });
      void navigate(`/admin/courses/${lesson.courseId}/lessons/${copy.id}/builder`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteLesson(deleteTarget.id);
      toast.success('Lesson deleted');
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-lessons'] });
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const result = lessonsQuery.data;
  const lessons = result?.items ?? [];

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Lessons"
          description="Create and compose reusable, section-based learning experiences."
          actions={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden />
              Create lesson
            </Button>
          }
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-surface/70 p-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search lessons by title, slug, or summary"
              aria-label="Search lessons"
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as '' | 'draft' | 'published');
              setPage(1);
            }}
            aria-label="Filter lessons by status"
            className="lv-focus-ring h-10 rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground sm:w-44"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

        {lessonsQuery.isError ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="Could not load lessons"
            description="Check your connection and try again."
            action={<Button onClick={() => void lessonsQuery.refetch()}>Retry</Button>}
            className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
          />
        ) : lessonsQuery.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy aria-label="Loading lessons">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3 rounded-2xl border border-border/60 p-4">
                <div className="flex items-start justify-between">
                  <Skeleton variant="rectangular" width={40} height={40} className="rounded-xl" />
                  <Skeleton variant="text" width={72} />
                </div>
                <Skeleton variant="text" width="70%" />
                <Skeleton variant="text" width="95%" />
                <Skeleton variant="text" width="45%" />
              </div>
            ))}
          </div>
        ) : lessons.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="No lessons found"
            description={
              search || status
                ? 'Try changing the search or status filter.'
                : 'Create your first lesson and compose it from reusable sections.'
            }
            action={
              !search && !status ? (
                <Button onClick={() => setCreateOpen(true)}>Create lesson</Button>
              ) : undefined
            }
            className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lessons.map((lesson) => (
              <article
                key={lesson.id}
                className="group flex min-h-[190px] flex-col rounded-2xl border border-border/70 bg-surface/80 p-4 shadow-lv-sm transition-all duration-fast hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lv-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileEdit className="h-5 w-5" aria-hidden />
                  </span>
                  <Badge variant={lesson.publishStatus === 'published' ? 'success' : 'secondary'}>
                    {lesson.publishStatus}
                  </Badge>
                </div>
                <div className="mt-3 min-w-0 flex-1">
                  <Text className="truncate font-semibold">{lesson.title}</Text>
                  <Text size="caption" className="mt-1 line-clamp-2 text-foreground-muted">
                    {lesson.summary || 'No summary yet.'}
                  </Text>
                  <Text size="caption" className="mt-3 text-foreground-muted">
                    {lesson.courseTitle} · {lesson.moduleTitle}
                  </Text>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
                  <Text size="caption" className="text-foreground-muted">
                    {lesson.sectionCount} sections · {lesson.estimatedMinutes} min
                  </Text>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => void handleDuplicate(lesson)}
                      aria-label={`Duplicate ${lesson.title}`}
                      title="Duplicate"
                    >
                      <Copy className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeleteTarget(lesson)}
                      aria-label={`Delete ${lesson.title}`}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-error" aria-hidden />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        void navigate(
                          `/admin/courses/${lesson.courseId}/lessons/${lesson.id}/builder`,
                        )
                      }
                    >
                      Open
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {(result?.totalPages ?? 1) > 1 ? (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <Text size="caption" className="text-foreground-muted">
              Page {page} of {result?.totalPages}
            </Text>
            <Pagination
              currentPage={page}
              totalPages={result?.totalPages ?? 1}
              onPageChange={setPage}
            />
          </div>
        ) : null}
      </div>

      <Modal
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) resetCreate();
        }}
      >
        <ModalContent className="max-w-lg">
          <ModalHeader>
            <ModalTitle>Create lesson</ModalTitle>
            <ModalDescription>
              The builder will scaffold the reusable section structure automatically.
            </ModalDescription>
          </ModalHeader>
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <Text size="sm" className="font-medium">Course</Text>
              <select
                value={courseId}
                onChange={(event) => {
                  setCourseId(event.target.value);
                  setChapterId('');
                }}
                className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground"
              >
                <option value="">Select a course</option>
                {(coursesQuery.data?.items ?? []).map((course) => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <Text size="sm" className="font-medium">Module / Chapter</Text>
              <select
                value={chapterId}
                disabled={!courseId || courseQuery.isLoading}
                onChange={(event) => setChapterId(event.target.value)}
                className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground disabled:opacity-50"
              >
                <option value="">Select a chapter</option>
                {chapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>{chapter.label}</option>
                ))}
              </select>
            </label>
            <Input
              label="Lesson title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setSlug(slugify(event.target.value));
              }}
            />
            <Input label="Slug" value={slug} onChange={(event) => setSlug(event.target.value)} />
            <Input
              label="Estimated minutes"
              type="number"
              min={0}
              value={String(estimatedMinutes)}
              onChange={(event) => setEstimatedMinutes(Number(event.target.value) || 0)}
            />
            <Input
              label="Summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
            />
          </div>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              isLoading={busy}
              disabled={!courseId || !chapterId || !title.trim() || !slug.trim()}
              onClick={() => void handleCreate()}
            >
              Create and open
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <ModalContent className="max-w-sm">
          <ModalHeader>
            <ModalTitle>Delete lesson?</ModalTitle>
            <ModalDescription>
              “{deleteTarget?.title}” and all of its sections and content will be permanently deleted.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" isLoading={busy} onClick={() => void confirmDelete()}>
              Delete lesson
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
