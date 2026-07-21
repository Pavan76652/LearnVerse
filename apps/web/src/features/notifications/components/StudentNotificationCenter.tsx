import {
  Badge,
  Button,
  EmptyState,
  Heading,
  Input,
  Text,
  cn,
} from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { getRevisionHub, deleteReminder } from '../../notes-revision/api/notes-revision-api';
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationUnreadCount,
  useNotifications,
} from '../hooks/use-notifications';
import {
  NOTIFICATION_OVERLAY_TRANSITION,
  NOTIFICATION_PANEL_SPRING,
} from '../lib/notification-motion';
import {
  STUDENT_FILTERS,
  filterStudentNotifications,
  groupStudentNotifications,
  inboxToStudentView,
  reminderToStudentView,
  type StudentNotificationFilter,
  type StudentNotificationView,
} from '../lib/student-notification-model';
import { NotificationListSkeleton } from './NotificationSkeleton';
import { StudentNotificationRow } from './StudentNotificationRow';

export interface StudentNotificationCenterProps {
  open: boolean;
  onClose: () => void;
  className?: string;
}

/**
 * Student Notification Center — beautiful inbox panel with search, filters,
 * date groups, and mark-read / delete. Uses existing APIs only (no backend changes).
 */
export function StudentNotificationCenter({
  open,
  onClose,
  className,
}: StudentNotificationCenterProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const listId = useId();
  useFocusTrap(open, panelRef);

  const [filter, setFilter] = useState<StudentNotificationFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const listQuery = useNotifications({ limit: 50 }, open);
  const unreadQuery = useNotificationUnreadCount(open);
  const revisionQuery = useQuery({
    queryKey: ['notes-revision', 'hub', 'notification-center'],
    queryFn: getRevisionHub,
    enabled: open,
    staleTime: 60_000,
  });
  const queryClient = useQueryClient();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const deleteInbox = useDeleteNotification();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 220);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setSearch('');
      setDebouncedSearch('');
      setFilter('all');
      setStatusMessage('');
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const merged = useMemo(() => {
    const inbox = (listQuery.data?.items ?? []).map(inboxToStudentView);
    const reminders = (revisionQuery.data?.dueReminders ?? []).map(reminderToStudentView);
    const inboxReminderIds = new Set(
      inbox
        .filter((item) => item.filterKey === 'reminders')
        .map((item) => item.reminderId)
        .filter(Boolean),
    );
    const uniqueReminders = reminders.filter((item) => !inboxReminderIds.has(item.reminderId));
    return [...inbox, ...uniqueReminders];
  }, [listQuery.data?.items, revisionQuery.data?.dueReminders]);

  const filtered = useMemo(
    () => filterStudentNotifications(merged, filter, debouncedSearch),
    [merged, filter, debouncedSearch],
  );
  const groups = useMemo(() => groupStudentNotifications(filtered), [filtered]);

  const unreadCount =
    unreadQuery.data?.unreadCount ??
    listQuery.data?.unreadCount ??
    merged.filter((item) => !item.isRead).length;

  const loading = listQuery.isLoading || (revisionQuery.isLoading && !revisionQuery.data);
  const isFetching =
    (listQuery.isFetching || revisionQuery.isFetching) && !loading && Boolean(listQuery.data);
  const error = listQuery.isError && !listQuery.data;

  const handleMarkRead = useCallback(
    (item: StudentNotificationView) => {
      if (item.inboxId) markRead.mutate(item.inboxId);
    },
    [markRead],
  );

  const handleDelete = useCallback(
    (item: StudentNotificationView) => {
      if (item.inboxId) {
        deleteInbox.mutate(item.inboxId);
        return;
      }
      if (item.reminderId) {
        void deleteReminder(item.reminderId).then(() => {
          void queryClient.invalidateQueries({ queryKey: ['notes-revision'] });
          void revisionQuery.refetch();
        });
      }
    },
    [deleteInbox, queryClient, revisionQuery],
  );

  const handleMarkAll = useCallback(() => {
    markAll.mutate(undefined, {
      onSuccess: () => {
        setStatusMessage('All notifications marked as read');
      },
    });
  }, [markAll]);

  const filterCounts = useMemo(() => {
    const counts: Record<StudentNotificationFilter, number> = {
      all: merged.length,
      achievements: 0,
      courses: 0,
      ai_tutor: 0,
      reminders: 0,
      system: 0,
    };
    for (const item of merged) counts[item.filterKey] += 1;
    return counts;
  }, [merged]);

  const overlayTransition = {
    ...NOTIFICATION_OVERLAY_TRANSITION,
    duration: reduceMotion ? 0 : NOTIFICATION_OVERLAY_TRANSITION.duration,
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm dark:bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={overlayTransition}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={reduceMotion ? overlayTransition : NOTIFICATION_PANEL_SPRING}
            onClick={(event) => event.stopPropagation()}
            className={cn(
              'absolute inset-y-0 right-0 flex w-full max-w-[100vw] flex-col border-l border-border/70',
              'bg-gradient-to-b from-surface via-surface to-background-subtle/80 shadow-lv-xl',
              'dark:from-surface dark:via-surface dark:to-background',
              'sm:max-w-[min(420px,100vw)]',
              'pt-[env(safe-area-inset-top)]',
              className,
            )}
          >
            <div className="relative shrink-0 overflow-hidden border-b border-border/60 px-4 pb-4 pt-4">
              <div
                className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -left-8 bottom-0 h-28 w-28 rounded-full bg-secondary/10 blur-3xl dark:bg-secondary/10"
                aria-hidden
              />

              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lv bg-primary/10 text-primary">
                      <Sparkles className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <Heading
                        id={titleId}
                        level={2}
                        className="truncate text-h4 font-semibold tracking-tight text-foreground"
                      >
                        Notification Center
                      </Heading>
                      <Text size="caption" className="text-foreground-muted">
                        Stay on top of learning updates
                      </Text>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {unreadCount > 0 ? (
                      <Badge variant="secondary" aria-live="polite">
                        {unreadCount} unread
                      </Badge>
                    ) : (
                      <Badge variant="outline">All caught up</Badge>
                    )}
                    {isFetching ? (
                      <Text size="caption" className="text-foreground-muted" aria-live="polite">
                        Updating…
                      </Text>
                    ) : null}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onClose}
                  aria-label="Close notification center"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="relative mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                    aria-hidden
                  />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search notifications"
                    aria-label="Search notifications"
                    aria-controls={listId}
                    className="h-10 rounded-lv border-border/70 bg-background-subtle/60 pl-9 dark:bg-background-subtle/40"
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 rounded-lv"
                  disabled={markAll.isPending || unreadCount === 0}
                  aria-busy={markAll.isPending || undefined}
                  onClick={handleMarkAll}
                >
                  <CheckCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                  {markAll.isPending ? 'Marking…' : 'Mark all'}
                </Button>
              </div>
              <span className="sr-only" aria-live="polite">
                {statusMessage}
              </span>
            </div>

            <div
              className="shrink-0 border-b border-border/50 px-3 py-2"
              role="toolbar"
              aria-label="Filter notifications by category"
            >
              <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STUDENT_FILTERS.map((chip) => {
                  const active = filter === chip.id;
                  const count = filterCounts[chip.id];
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setFilter(chip.id)}
                      aria-pressed={active}
                      aria-controls={listId}
                      aria-label={`${chip.label}${count > 0 ? `, ${count} notifications` : ''}${active ? ', selected' : ''}`}
                      className={cn(
                        'lv-focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-caption font-semibold transition-colors duration-fast',
                        active
                          ? 'border-primary/40 bg-primary/10 text-primary'
                          : 'border-border/70 bg-surface/80 text-foreground-muted hover:bg-background-subtle hover:text-foreground',
                      )}
                    >
                      <chip.icon className="h-3.5 w-3.5" aria-hidden />
                      <span aria-hidden>{chip.label}</span>
                      {count > 0 ? (
                        <span
                          aria-hidden
                          className={cn(
                            'rounded-full px-1.5 text-[10px] tabular-nums',
                            active ? 'bg-primary/15' : 'bg-background-subtle',
                          )}
                        >
                          {count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id={listId}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
              role="region"
              aria-label="Notifications"
            >
              {error ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
                  <Text size="sm" className="text-foreground-secondary">
                    Notifications could not be loaded.
                  </Text>
                  <Button size="sm" variant="outline" onClick={() => void listQuery.refetch()}>
                    Try again
                  </Button>
                </div>
              ) : loading ? (
                <NotificationListSkeleton count={5} />
              ) : groups.length === 0 ? (
                <EmptyState
                  icon={<Bell className="h-5 w-5" aria-hidden />}
                  title={
                    debouncedSearch || filter !== 'all'
                      ? 'No matching notifications'
                      : "You're all caught up"
                  }
                  description={
                    debouncedSearch || filter !== 'all'
                      ? 'Try another filter or clear your search.'
                      : 'Achievements, courses, AI Tutor tips, and reminders will show up here.'
                  }
                  className="min-h-[280px] border-0 bg-transparent"
                />
              ) : (
                <div className="space-y-5">
                  {groups.map((group) => (
                    <section key={group.label} aria-label={group.label}>
                      <Text
                        size="caption"
                        className="mb-2 px-1 font-semibold uppercase tracking-[0.08em] text-foreground-muted"
                      >
                        {group.label}
                      </Text>
                      <ul className="space-y-2.5">
                        <AnimatePresence initial={false} mode="popLayout">
                          {group.items.map((item, index) => (
                            <li key={item.id}>
                              <StudentNotificationRow
                                notification={item}
                                index={index}
                                onMarkRead={handleMarkRead}
                                onDelete={handleDelete}
                              />
                            </li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
