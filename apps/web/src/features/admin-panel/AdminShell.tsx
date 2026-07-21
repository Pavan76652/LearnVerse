import { Button } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { AdminNotificationsPanel } from './AdminNotificationsPanel';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';

/**
 * Admin Panel layout — a separate interface from the student app.
 * Composes the admin sidebar, topbar, main content area, and the
 * notification slide-over. Pages render as children (or via Outlet).
 */
export function AdminShell({ children }: { children?: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(mobileOpen, mobileDrawerRef);

  // Close overlays whenever the admin navigates.
  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 z-40 hidden h-screen w-[248px] shrink-0 border-r border-border lg:block">
        <AdminSidebar indicatorId="lv-admin-nav-desktop" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          onOpenMobileNav={() => setMobileOpen(true)}
          onToggleNotifications={() => setNotificationsOpen((open) => !open)}
          notificationsOpen={notificationsOpen}
        />

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.15 }}
              onClick={() => setMobileOpen(false)}
              role="presentation"
            >
              <motion.div
                ref={mobileDrawerRef}
                id="admin-mobile-nav"
                role="dialog"
                aria-modal="true"
                aria-label="Admin navigation"
                initial={reduceMotion ? { opacity: 0 } : { x: -300 }}
                animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { x: -300 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(event) => event.stopPropagation()}
                className="relative flex h-full w-[280px] flex-col border-r border-border bg-surface shadow-lv-xl"
              >
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-3 top-3 z-10"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </Button>
                <AdminSidebar
                  indicatorId="lv-admin-nav-mobile"
                  onNavigate={() => setMobileOpen(false)}
                />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Main content area */}
        <main id="admin-main" className="flex-1 px-4 py-6 pb-16 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={location.pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto w-full max-w-6xl"
          >
            {children ?? <Outlet />}
          </motion.div>
        </main>
      </div>

      {/* Notification area */}
      <AdminNotificationsPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
}
