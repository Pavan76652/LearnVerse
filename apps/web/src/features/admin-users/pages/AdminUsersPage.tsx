import { useEffect, useMemo, useState } from 'react';
import {
  Button,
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
import type { AdminUserListItem, UserRole } from '@learnverse/types';
import { Search, Users } from 'lucide-react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../../auth/hooks/useAuth';
import { AdminPageHeader } from '../../admin-panel';
import { PageErrorState } from '../../app-shell/PageStates';
import { UsersTable } from '../components/UsersTable';
import { UserProfileModal } from '../components/UserProfileModal';
import { useAdminUsers, useUpdateUserStatus } from '../hooks/use-admin-users';

const PAGE_SIZE = 10;

const ROLE_OPTIONS: Array<{ value: '' | UserRole; label: string }> = [
  { value: '', label: 'All roles' },
  { value: 'student', label: 'Student' },
  { value: 'instructor', label: 'Instructor' },
  { value: 'admin', label: 'Admin' },
  { value: 'super_admin', label: 'Super admin' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Disabled' },
] as const;

/**
 * Admin User Management — searchable, filterable, paginated user table
 * with profile preview and account disable/enable.
 */
export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<'' | UserRole>('');
  const [status, setStatus] = useState<'' | 'active' | 'inactive'>('');
  const [page, setPage] = useState(1);
  const [profileUser, setProfileUser] = useState<AdminUserListItem | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUserListItem | null>(null);

  // Debounce search so we don't hit the API on every keystroke.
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
      ...(search ? { search } : {}),
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
    }),
    [page, search, role, status],
  );

  const { data, isLoading, isError, isFetching, refetch } = useAdminUsers(query);
  const statusMutation = useUpdateUserStatus();

  const confirmToggleStatus = (target: AdminUserListItem) => {
    setStatusTarget(null);
    statusMutation.mutate(
      { userId: target.id, isActive: !target.isActive },
      {
        onSuccess: (updated) => {
          toast.success(updated.isActive ? 'Account enabled' : 'Account disabled');
          setProfileUser((prev) =>
            prev && prev.id === updated.id ? { ...prev, isActive: updated.isActive } : prev,
          );
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  if (isError) {
    return (
      <PageErrorState
        title="Could not load users"
        message="The user list could not be loaded. Check your connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const items = data?.items ?? [];

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Users"
          description="Manage learner and staff accounts across LearnVerse."
          actions={
            <div
              className="flex items-center gap-2 rounded-full border border-border/70 bg-surface/70 px-3 py-1.5 text-caption text-foreground-muted"
              role="status"
            >
              <Users className="h-3.5 w-3.5" aria-hidden />
              {isLoading ? 'Loading…' : `${total.toLocaleString()} total`}
              {isFetching && !isLoading ? <span className="text-primary">· updating</span> : null}
            </div>
          }
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface/60 p-3 backdrop-blur-sm sm:flex-row sm:items-end">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, email, or username"
              aria-label="Search users"
              className="pl-9"
            />
          </div>
          <label className="block shrink-0 space-y-1 sm:w-40">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Role
            </Text>
            <select
              className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground"
              value={role}
              onChange={(event) => {
                setRole(event.target.value as '' | UserRole);
                setPage(1);
              }}
              aria-label="Filter by role"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block shrink-0 space-y-1 sm:w-40">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Status
            </Text>
            <select
              className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as '' | 'active' | 'inactive');
                setPage(1);
              }}
              aria-label="Filter by status"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {(search || role || status) && (
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setRole('');
                setStatus('');
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2" aria-busy aria-label="Loading users">
            <Skeleton variant="rectangular" height={48} />
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={56} />
            ))}
          </div>
        ) : (
          <UsersTable
            users={items}
            currentUserId={currentUser?.id}
            onViewProfile={setProfileUser}
            onToggleStatus={setStatusTarget}
            statusPendingId={statusMutation.isPending ? statusMutation.variables?.userId : null}
          />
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

      <UserProfileModal
        user={profileUser}
        open={Boolean(profileUser)}
        onOpenChange={(open) => {
          if (!open) setProfileUser(null);
        }}
        onToggleStatus={setStatusTarget}
        statusPending={statusMutation.isPending}
      />

      <Modal
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
      >
        <ModalContent className="max-w-sm">
          <ModalHeader>
            <ModalTitle>
              {statusTarget?.isActive ? 'Disable account?' : 'Enable account?'}
            </ModalTitle>
            <ModalDescription>
              {statusTarget?.isActive
                ? `${statusTarget.displayName} will be signed out of active sessions and unable to sign in until re-enabled.`
                : `${statusTarget?.displayName ?? 'This user'} will be able to sign in and resume learning immediately.`}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setStatusTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={statusTarget?.isActive ? 'danger' : 'primary'}
              onClick={() => statusTarget && confirmToggleStatus(statusTarget)}
            >
              {statusTarget?.isActive ? 'Disable account' : 'Enable account'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
