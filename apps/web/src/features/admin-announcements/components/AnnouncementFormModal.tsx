import {
  Button,
  Input,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Text,
  cn,
} from '@learnverse/ui';
import type {
  AnnouncementItem,
  AnnouncementTarget,
  CreateAnnouncementInput,
} from '@learnverse/types';
import { useEffect, useMemo, useState } from 'react';
import { listAdminUsers } from '../../admin-users/api/users-api';
import { listAdminCourses } from '../../course-engine/api/courses-api';

export interface AnnouncementFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: AnnouncementItem | null;
  onSubmit: (input: CreateAnnouncementInput & { id?: string }) => Promise<void>;
  pending?: boolean;
}

const TARGETS: Array<{ value: AnnouncementTarget; label: string; hint: string }> = [
  { value: 'all_students', label: 'All students', hint: 'Every active student account' },
  { value: 'course', label: 'Specific course', hint: 'Students enrolled in one course' },
  { value: 'user', label: 'Specific user', hint: 'A single student' },
];

/**
 * Create / edit announcement form with targeting and optional schedule / send.
 */
export function AnnouncementFormModal({
  open,
  onOpenChange,
  initial,
  onSubmit,
  pending,
}: AnnouncementFormModalProps) {
  const editing = Boolean(initial);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetType, setTargetType] = useState<AnnouncementTarget>('all_students');
  const [courseId, setCourseId] = useState('');
  const [userId, setUserId] = useState('');
  const [href, setHref] = useState('/dashboard');
  const [actionLabel, setActionLabel] = useState('Learn more');
  const [scheduleLocal, setScheduleLocal] = useState('');
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [students, setStudents] = useState<Array<{ id: string; label: string }>>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setBody(initial?.body ?? '');
    setTargetType(initial?.targetType ?? 'all_students');
    setCourseId(initial?.courseId ?? '');
    setUserId(initial?.userId ?? '');
    setHref(initial?.href ?? '/dashboard');
    setActionLabel(initial?.actionLabel ?? 'Learn more');
    setScheduleLocal(
      initial?.scheduleAt
        ? new Date(initial.scheduleAt).toISOString().slice(0, 16)
        : '',
    );
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingTargets(true);
    void Promise.all([
      listAdminCourses({ page: 1, limit: 100 }),
      listAdminUsers({ page: 1, limit: 50, role: 'student', status: 'active' }),
    ])
      .then(([courseResult, userResult]) => {
        if (cancelled) return;
        setCourses(courseResult.items.map((c) => ({ id: c.id, title: c.title })));
        setStudents(
          userResult.items.map((u) => ({
            id: u.id,
            label: `${u.displayName} · ${u.email}`,
          })),
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingTargets(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const canSubmit = useMemo(() => {
    if (!title.trim() || !body.trim()) return false;
    if (targetType === 'course' && !courseId) return false;
    if (targetType === 'user' && !userId) return false;
    return true;
  }, [title, body, targetType, courseId, userId]);

  const buildPayload = (sendImmediately: boolean): CreateAnnouncementInput & { id?: string } => ({
    ...(editing && initial ? { id: initial.id } : {}),
    title: title.trim(),
    body: body.trim(),
    targetType,
    courseId: targetType === 'course' ? courseId : null,
    userId: targetType === 'user' ? userId : null,
    href: href.trim() || null,
    actionLabel: actionLabel.trim() || null,
    scheduleAt: !sendImmediately && scheduleLocal
      ? new Date(scheduleLocal).toISOString()
      : null,
    sendImmediately,
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <ModalHeader>
          <ModalTitle>{editing ? 'Edit announcement' : 'Create announcement'}</ModalTitle>
          <ModalDescription>
            Compose an inbox announcement. No email is sent — students see it in their Notification Center.
          </ModalDescription>
        </ModalHeader>

        <div className="space-y-4">
          <label className="block space-y-1.5">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Title
            </Text>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Platform maintenance tonight"
              maxLength={200}
            />
          </label>

          <label className="block space-y-1.5">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Message
            </Text>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              maxLength={8000}
              placeholder="Write the announcement body…"
              className="lv-focus-ring w-full rounded-lv border border-border bg-surface px-3 py-2 text-body-sm text-foreground"
            />
          </label>

          <fieldset className="space-y-2">
            <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
              Target
            </Text>
            <div className="grid gap-2 sm:grid-cols-3">
              {TARGETS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTargetType(option.value)}
                  aria-pressed={targetType === option.value}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-left transition-colors',
                    targetType === option.value
                      ? 'border-primary/40 bg-primary/10'
                      : 'border-border/70 bg-background-subtle/40 hover:bg-background-subtle',
                  )}
                >
                  <Text size="sm" className="font-semibold text-foreground">
                    {option.label}
                  </Text>
                  <Text size="caption" className="mt-0.5 text-foreground-muted">
                    {option.hint}
                  </Text>
                </button>
              ))}
            </div>
          </fieldset>

          {targetType === 'course' ? (
            <label className="block space-y-1.5">
              <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                Course
              </Text>
              <select
                className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                disabled={loadingTargets}
              >
                <option value="">Select a course…</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {targetType === 'user' ? (
            <label className="block space-y-1.5">
              <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                Student
              </Text>
              <select
                className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                disabled={loadingTargets}
              >
                <option value="">Select a student…</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                Action label
              </Text>
              <Input value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} />
            </label>
            <label className="block space-y-1.5">
              <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                Action link
              </Text>
              <Input value={href} onChange={(e) => setHref(e.target.value)} placeholder="/dashboard" />
            </label>
          </div>

          {!editing || initial?.status !== 'sent' ? (
            <label className="block space-y-1.5">
              <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
                Schedule (optional)
              </Text>
              <Input
                type="datetime-local"
                value={scheduleLocal}
                onChange={(e) => setScheduleLocal(e.target.value)}
              />
              <Text size="caption" className="text-foreground-muted">
                Leave empty to save as draft. Use Send now to deliver immediately.
              </Text>
            </label>
          ) : null}
        </div>

        <ModalFooter className="mt-6 flex-wrap gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="outline"
            disabled={!canSubmit || pending}
            onClick={() => void onSubmit(buildPayload(false))}
          >
            {editing ? 'Save changes' : 'Save draft'}
          </Button>
          {!editing ? (
            <Button
              variant="primary"
              disabled={!canSubmit || pending}
              onClick={() => void onSubmit(buildPayload(true))}
            >
              Send immediately
            </Button>
          ) : null}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
