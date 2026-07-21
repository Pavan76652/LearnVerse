import { Button, Heading, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { NotificationInbox } from '../notifications';
import {
  NOTIFICATION_OVERLAY_TRANSITION,
  NOTIFICATION_PANEL_SPRING,
} from '../notifications/lib/notification-motion';

export interface AdminNotificationsPanelProps {
  open: boolean;
  onClose: () => void;
  className?: string;
}

/**
 * Admin notification slide-over — consumes the reusable NotificationInbox.
 */
export function AdminNotificationsPanel({ open, onClose, className }: AdminNotificationsPanelProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  useFocusTrap(open, panelRef);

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
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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
              'sm:max-w-[min(400px,100vw)]',
              'pt-[env(safe-area-inset-top)]',
              className,
            )}
          >
            <div className="relative flex shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
              <div className="min-w-0">
                <Heading
                  id={titleId}
                  level={2}
                  className="truncate text-h4 font-semibold tracking-tight text-foreground"
                >
                  Notifications
                </Heading>
                <Text size="caption" className="text-foreground-muted">
                  Platform alerts and updates
                </Text>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close notifications">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <NotificationInbox
              enabled={open}
              emptyTitle="You're all caught up"
              emptyDescription="Platform alerts, new sign-ups, and content updates will appear here."
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
