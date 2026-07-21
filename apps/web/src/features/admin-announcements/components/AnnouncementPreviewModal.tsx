import {
  Badge,
  Button,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Skeleton,
  Text,
} from '@learnverse/ui';
import { Megaphone } from 'lucide-react';
import { useAnnouncementPreview } from '../hooks/use-announcements';

export interface AnnouncementPreviewModalProps {
  announcementId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend?: () => void;
  sendPending?: boolean;
  canSend?: boolean;
}

/** Live preview of the student inbox notification for an announcement. */
export function AnnouncementPreviewModal({
  announcementId,
  open,
  onOpenChange,
  onSend,
  sendPending,
  canSend,
}: AnnouncementPreviewModalProps) {
  const previewQuery = useAnnouncementPreview(announcementId, open);

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-lg">
        <ModalHeader>
          <ModalTitle>Announcement preview</ModalTitle>
          <ModalDescription>
            This is how the notification will appear in the student Notification Center.
          </ModalDescription>
        </ModalHeader>

        {previewQuery.isLoading ? (
          <Skeleton variant="rectangular" height={160} className="rounded-2xl" />
        ) : previewQuery.isError || !previewQuery.data ? (
          <Text size="sm" className="text-foreground-muted">
            Preview could not be loaded.
          </Text>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border/60 bg-gradient-to-b from-surface to-background-subtle/50 p-4 shadow-sm">
              <div className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Megaphone className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <Text className="font-semibold text-foreground">{previewQuery.data.title}</Text>
                  <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                    {previewQuery.data.message}
                  </Text>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline">system</Badge>
                    <Badge variant="outline">high priority</Badge>
                    {previewQuery.data.actionLabel ? (
                      <Badge variant="secondary">{previewQuery.data.actionLabel}</Badge>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-background-subtle/40 px-3 py-2.5">
              <Text size="caption" className="text-foreground-muted">
                Target · {previewQuery.data.targetLabel}
              </Text>
              <Text size="sm" className="font-medium text-foreground">
                {previewQuery.data.recipientCount.toLocaleString()} recipient
                {previewQuery.data.recipientCount === 1 ? '' : 's'}
              </Text>
            </div>
          </div>
        )}

        <ModalFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {canSend && onSend ? (
            <Button variant="primary" disabled={sendPending} onClick={onSend}>
              Send now
            </Button>
          ) : null}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
