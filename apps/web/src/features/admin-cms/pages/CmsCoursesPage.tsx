import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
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
  COURSE_STATUS_ORDER,
  getCourseStatusMeta,
  type AdminCourseSummary,
  type CourseStatus,
} from '@learnverse/types';
import { BookOpen, Search } from 'lucide-react';
import { getApiErrorMessage } from '../../../lib/api-client';
import {
  deleteCourse,
  duplicateCourse,
  listAdminCourses,
  updateCourseStatus,
} from '../../course-engine/api/courses-api';
import { AdminPageHeader } from '../../admin-panel';
import { PageErrorState } from '../../app-shell/PageStates';
import { publishCourse, unpublishCourse } from '../api/cms-api';
import { AdminCourseCard } from '../components/AdminCourseCard';

const PAGE_SIZE = 9;

type StatusFilter = 'all' | CourseStatus;

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All statuses' },
  ...COURSE_STATUS_ORDER.map((meta) => ({ value: meta.value, label: meta.label })),
];

/** Admin-only course management grid. */
export function CmsCoursesPage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCourseSummary | null>(null);

  useEffect(() => {
    const id = globalThis.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => globalThis.clearTimeout(id);
  }, [searchInput]);

  const query = {
    page,
    limit: PAGE_SIZE,
    ...(search ? { search } : {}),
    ...(status !== 'all' ? { status } : {}),
  };

  const { data, refetch, isLoading, isError, isFetching } = useQuery({
    queryKey: ['admin-courses', query],
    queryFn: () => listAdminCourses(query),
    placeholderData: (previous) => previous,
  });

  const runAction = async (
    course: AdminCourseSummary,
    action: () => Promise<unknown>,
    successMessage: string,
  ) => {
    setBusyCourseId(course.id);
    try {
      await action();
      toast.success(successMessage);
      await refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusyCourseId(null);
    }
  };

  const changeStatus = (course: AdminCourseSummary, nextStatus: CourseStatus) => {
    if (nextStatus === course.status) return;
    if (nextStatus === 'published') {
      void runAction(course, () => publishCourse(course.id), 'Course published');
      return;
    }
    if (nextStatus === 'draft' && course.status === 'published') {
      void runAction(course, () => unpublishCourse(course.id), 'Course moved to draft');
      return;
    }
    void runAction(
      course,
      () => updateCourseStatus(course.id, nextStatus),
      `Course marked ${getCourseStatusMeta(nextStatus).label}`,
    );
  };

  if (isError) {
    return (
      <PageErrorState
        title="Could not load courses"
        message="The course collection could not be loaded. Check your connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const courses = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Courses"
          description="Manage course visibility, publishing, and learning catalog metadata."
          actions={
            <div
              className="rounded-full border border-border/70 bg-surface/70 px-3 py-1.5 text-caption text-foreground-muted"
              role="status"
            >
              {isLoading ? 'Loading…' : `${total.toLocaleString()} courses`}
              {isFetching && !isLoading ? <span className="text-primary"> · updating</span> : null}
            </div>
          }
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface/60 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search courses by title, slug, or description"
              aria-label="Search courses"
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              setPage(1);
            }}
            aria-label="Filter courses by status"
            className="lv-focus-ring h-10 rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground sm:w-44"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {(search || status !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setStatus('all');
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading courses" aria-busy>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3 rounded-2xl border border-border/60 p-3">
                <Skeleton variant="rectangular" height={150} />
                <Skeleton variant="text" width="65%" />
                <Skeleton variant="text" width="90%" />
                <Skeleton variant="rectangular" height={64} />
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="No courses found"
            description="Try another search or status filter."
            className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <AdminCourseCard
                key={course.id}
                course={course}
                busy={busyCourseId === course.id}
                onEdit={(item) => void navigate(`/admin/courses/${item.id}`)}
                onPublish={(item) =>
                  void runAction(item, () => publishCourse(item.id), 'Course published')
                }
                onUnpublish={(item) =>
                  void runAction(item, () => unpublishCourse(item.id), 'Course unpublished')
                }
                onDelete={setDeleteTarget}
                onDuplicate={(item) =>
                  void runAction(item, () => duplicateCourse(item.id), 'Course duplicated as draft')
                }
                onStatusChange={changeStatus}
              />
            ))}
          </div>
        )}

        {!isLoading && totalPages > 1 ? (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <Text size="caption" className="text-foreground-muted">
              Page {page} of {totalPages}
            </Text>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        ) : null}
      </div>

      <Modal open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Delete course?</ModalTitle>
            <ModalDescription>
              {deleteTarget
                ? `${deleteTarget.title} will be removed from course management. This action cannot be undone from this page.`
                : ''}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={!deleteTarget || busyCourseId === deleteTarget.id}
              onClick={() => {
                if (!deleteTarget) return;
                const target = deleteTarget;
                setDeleteTarget(null);
                void runAction(target, () => deleteCourse(target.id), 'Course deleted');
              }}
            >
              Delete course
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
