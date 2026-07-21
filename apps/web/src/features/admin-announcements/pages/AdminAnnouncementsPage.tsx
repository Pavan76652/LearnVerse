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
  Skeleton,
  Text,
  toast,
} from '@learnverse/ui';
import type { AnnouncementItem, AnnouncementStatus, CreateAnnouncementInput } from '@learnverse/types';
import { Megaphone, Plus, Search } from 'lucide-react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { AdminPageHeader } from '../../admin-panel';
import { PageErrorState } from '../../app-shell/PageStates';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { AnnouncementFormModal } from '../components/AnnouncementFormModal';
import { AnnouncementPreviewModal } from '../components/AnnouncementPreviewModal';
import {
  useAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  useScheduleAnnouncement,
  useSendAnnouncement,
  useUpdateAnnouncement,
} from '../hooks/use-announcements';

const STATUS_FILTERS: Array<{ value: '' | AnnouncementStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'sent', label: 'Sent' },
];

/**
 * Admin Announcements — create, edit, schedule, preview, and send inbox announcements.
 */
export function AdminAnnouncementsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | AnnouncementStatus>('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementItem | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<AnnouncementItem | null>(null);
  const [scheduleLocal, setScheduleLocal] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AnnouncementItem | null>(null);

  useEffect(() => {
    const id = globalThis.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => globalThis.clearTimeout(id);
  }, [searchInput]);

  const query = useMemo(
    () => ({
      page: 1,
      limit: 30,
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
    }),
    [search, status],
  );

  const listQuery = useAnnouncements(query);
  const createMutation = useCreateAnnouncement();
  const updateMutation = useUpdateAnnouncement();
  const deleteMutation = useDeleteAnnouncement();
  const scheduleMutation = useScheduleAnnouncement();
  const sendMutation = useSendAnnouncement();

  const busy =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    scheduleMutation.isPending ||
    sendMutation.isPending;

  const handleFormSubmit = async (input: CreateAnnouncementInput & { id?: string }) => {
    try {
      if (input.id) {
        await updateMutation.mutateAsync({
          id: input.id,
          input: {
            title: input.title,
            body: input.body,
            targetType: input.targetType,
            courseId: input.courseId,
            userId: input.userId,
            href: input.href,
            actionLabel: input.actionLabel,
            scheduleAt: input.scheduleAt,
            clearSchedule: !input.scheduleAt,
          },
        });
        toast.success('Announcement updated');
      } else {
        const result = await createMutation.mutateAsync(input);
        if (input.sendImmediately && result && 'notificationsCreated' in result) {
          toast.success(
            `Sent to ${result.notificationsCreated.toLocaleString()} recipient${result.notificationsCreated === 1 ? '' : 's'}`,
          );
        } else {
          toast.success(input.scheduleAt ? 'Announcement scheduled' : 'Draft saved');
        }
      }
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleSend = async (item: AnnouncementItem) => {
    try {
      const result = await sendMutation.mutateAsync(item.id);
      toast.success(
        `Sent to ${result.notificationsCreated.toLocaleString()} recipient${result.notificationsCreated === 1 ? '' : 's'}`,
      );
      setPreviewId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleScheduleConfirm = async () => {
    if (!scheduleTarget || !scheduleLocal) return;
    try {
      await scheduleMutation.mutateAsync({
        id: scheduleTarget.id,
        input: { scheduleAt: new Date(scheduleLocal).toISOString() },
      });
      toast.success('Announcement scheduled');
      setScheduleTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success('Announcement deleted');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (listQuery.isError) {
    return (
      <PageErrorState
        title="Could not load announcements"
        message="Check your connection and try again."
        onRetry={() => void listQuery.refetch()}
      />
    );
  }

  const items = listQuery.data?.items ?? [];

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Announcements"
          description="Create, schedule, and send inbox announcements to students. No email."
          actions={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              New announcement
            </Button>
          }
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface/60 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search announcements"
              aria-label="Search announcements"
              className="pl-9"
            />
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="toolbar"
            aria-label="Filter by status"
          >
            {STATUS_FILTERS.map((option) => (
              <button
                key={option.value || 'all'}
                type="button"
                onClick={() => setStatus(option.value)}
                aria-pressed={status === option.value}
                className={
                  status === option.value
                    ? 'rounded-full bg-primary/10 px-3 py-1.5 text-caption font-semibold text-primary'
                    : 'rounded-full px-3 py-1.5 text-caption font-medium text-foreground-muted hover:bg-background-subtle'
                }
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {listQuery.isLoading ? (
          <div className="grid gap-4 lg:grid-cols-2" aria-busy>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={200} className="rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/70 bg-surface/40 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Megaphone className="h-5 w-5" aria-hidden />
            </span>
            <Text className="font-semibold text-foreground">No announcements yet</Text>
            <Text size="sm" className="max-w-sm text-foreground-muted">
              Create your first announcement to reach all students, a course cohort, or a single learner.
            </Text>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create announcement
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => (
              <AnnouncementCard
                key={item.id}
                announcement={item}
                busy={busy}
                onEdit={(ann) => {
                  setEditing(ann);
                  setFormOpen(true);
                }}
                onPreview={(ann) => setPreviewId(ann.id)}
                onSend={(ann) => void handleSend(ann)}
                onSchedule={(ann) => {
                  setScheduleTarget(ann);
                  setScheduleLocal(
                    ann.scheduleAt
                      ? new Date(ann.scheduleAt).toISOString().slice(0, 16)
                      : '',
                  );
                }}
                onDelete={(ann) => setDeleteTarget(ann)}
              />
            ))}
          </div>
        )}
      </div>

      <AnnouncementFormModal
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        initial={editing}
        pending={busy}
        onSubmit={handleFormSubmit}
      />

      <AnnouncementPreviewModal
        announcementId={previewId}
        open={Boolean(previewId)}
        onOpenChange={(open) => {
          if (!open) setPreviewId(null);
        }}
        canSend={Boolean(
          previewId && items.find((i) => i.id === previewId)?.status !== 'sent',
        )}
        sendPending={sendMutation.isPending}
        onSend={() => {
          const item = items.find((i) => i.id === previewId);
          if (item) void handleSend(item);
        }}
      />

      <Modal
        open={Boolean(scheduleTarget)}
        onOpenChange={(open) => {
          if (!open) setScheduleTarget(null);
        }}
      >
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Schedule announcement</ModalTitle>
            <ModalDescription>
              Choose when this announcement should be ready to dispatch. Use Send now to deliver immediately.
            </ModalDescription>
          </ModalHeader>
          <label className="block space-y-1.5">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Schedule at
            </Text>
            <Input
              type="datetime-local"
              value={scheduleLocal}
              onChange={(e) => setScheduleLocal(e.target.value)}
            />
          </label>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setScheduleTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={!scheduleLocal || scheduleMutation.isPending}
              onClick={() => void handleScheduleConfirm()}
            >
              Save schedule
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Delete announcement?</ModalTitle>
            <ModalDescription>
              “{deleteTarget?.title}” will be permanently removed. Sent announcements cannot be deleted.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => void handleDeleteConfirm()}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
