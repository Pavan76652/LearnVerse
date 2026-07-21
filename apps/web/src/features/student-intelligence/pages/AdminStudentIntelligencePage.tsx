import { useEffect, useMemo, useState } from 'react';
import { Button, Input, Pagination, Skeleton, Text } from '@learnverse/ui';
import type {
  StudentIntelligenceListItem,
  StudentIntelligenceSort,
} from '@learnverse/types';
import { BrainCircuit, Search } from 'lucide-react';
import { AdminPageHeader } from '../../admin-panel';
import { PageErrorState } from '../../app-shell/PageStates';
import { IntelligenceOverviewGrid } from '../components/IntelligenceOverviewGrid';
import { StudentDetailModal } from '../components/StudentDetailModal';
import { StudentIntelligenceTable } from '../components/StudentIntelligenceTable';
import {
  useStudentIntelligenceList,
  useStudentIntelligenceOverview,
} from '../hooks/use-student-intelligence';

const PAGE_SIZE = 10;

const SORT_OPTIONS: Array<{ value: StudentIntelligenceSort; label: string }> = [
  { value: 'recent', label: 'Recently active' },
  { value: 'study_time', label: 'Most study time' },
  { value: 'streak', label: 'Longest streak' },
  { value: 'lessons', label: 'Most lessons' },
];

/**
 * Student Intelligence Engine — admin-only learning analytics per student:
 * study time (total/daily/weekly), lesson progress, quiz accuracy,
 * playground and practice usage, streak history, and last activity.
 */
export function AdminStudentIntelligencePage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<StudentIntelligenceSort>('recent');
  const [page, setPage] = useState(1);
  const [inspected, setInspected] = useState<StudentIntelligenceListItem | null>(null);

  useEffect(() => {
    const id = globalThis.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => globalThis.clearTimeout(id);
  }, [searchInput]);

  const query = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      sort,
      ...(search ? { search } : {}),
    }),
    [page, search, sort],
  );

  const overviewQuery = useStudentIntelligenceOverview();
  const listQuery = useStudentIntelligenceList(query);

  if (listQuery.isError && overviewQuery.isError) {
    return (
      <PageErrorState
        title="Could not load student intelligence"
        message="Learning analytics could not be loaded. Check your connection and try again."
        onRetry={() => {
          void listQuery.refetch();
          void overviewQuery.refetch();
        }}
      />
    );
  }

  const total = listQuery.data?.total ?? 0;
  const totalPages = listQuery.data?.totalPages ?? 1;
  const students = listQuery.data?.items ?? [];

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Student Intelligence"
          description="Learning time, progress, accuracy, and engagement for every student."
          actions={
            <div
              className="flex items-center gap-2 rounded-full border border-border/70 bg-surface/70 px-3 py-1.5 text-caption text-foreground-muted"
              role="status"
            >
              <BrainCircuit className="h-3.5 w-3.5" aria-hidden />
              {listQuery.isLoading ? 'Loading…' : `${total.toLocaleString()} students`}
              {listQuery.isFetching && !listQuery.isLoading ? (
                <span className="text-primary">· updating</span>
              ) : null}
            </div>
          }
        />

        {overviewQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy>
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={104} className="rounded-xl" />
            ))}
          </div>
        ) : overviewQuery.isError ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-surface/40 p-4 text-center">
            <Text size="sm" className="text-foreground-secondary">
              Cohort overview could not be loaded.
            </Text>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => void overviewQuery.refetch()}
            >
              Retry overview
            </Button>
          </div>
        ) : overviewQuery.data ? (
          <IntelligenceOverviewGrid overview={overviewQuery.data} />
        ) : null}

        <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface/60 p-3 backdrop-blur-sm sm:flex-row sm:items-end">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search students by name, email, or username"
              aria-label="Search students"
              className="pl-9"
            />
          </div>
          <label className="block shrink-0 space-y-1 sm:w-48">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Sort by
            </Text>
            <select
              className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as StudentIntelligenceSort);
                setPage(1);
              }}
              aria-label="Sort students"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {(search || sort !== 'recent') && (
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setSort('recent');
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {listQuery.isError ? (
          <PageErrorState
            title="Could not load students"
            message="The student list could not be loaded."
            onRetry={() => void listQuery.refetch()}
          />
        ) : listQuery.isLoading ? (
          <div className="space-y-2" aria-busy aria-label="Loading students">
            <Skeleton variant="rectangular" height={48} />
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={56} />
            ))}
          </div>
        ) : (
          <StudentIntelligenceTable students={students} onInspect={setInspected} />
        )}

        {!listQuery.isLoading && !listQuery.isError && totalPages > 1 ? (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <Text size="caption" className="text-foreground-muted">
              Page {page} of {totalPages}
            </Text>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        ) : null}
      </div>

      <StudentDetailModal
        student={inspected}
        open={Boolean(inspected)}
        onOpenChange={(open) => {
          if (!open) setInspected(null);
        }}
      />
    </>
  );
}
