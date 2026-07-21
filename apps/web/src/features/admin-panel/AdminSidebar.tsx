import { Button, cn } from '@learnverse/ui';
import { motion } from 'framer-motion';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { useCallback } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/hooks/useAuth';
import { ADMIN_PANEL_NAV } from './admin-nav';

export interface AdminSidebarProps {
  /** Distinguishes desktop and mobile-drawer instances for the active pill. */
  indicatorId?: string;
  /** Called after a nav link is chosen (used to close the mobile drawer). */
  onNavigate?: () => void;
  className?: string;
}

/**
 * Admin Panel sidebar — brand header, admin sections, and account
 * actions. Reusable both as the desktop rail and inside the mobile drawer.
 */
export function AdminSidebar({
  indicatorId = 'lv-admin-nav-active',
  onNavigate,
  className,
}: AdminSidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = useCallback(async () => {
    await logout();
    void navigate('/login');
  }, [logout, navigate]);

  return (
    <div className={cn('flex h-full flex-col bg-surface/95 backdrop-blur-xl', className)}>
      <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
        <Link
          to="/admin/dashboard"
          onClick={onNavigate}
          className="lv-focus-ring flex min-w-0 items-center gap-2.5 rounded-lv"
          aria-label="Admin dashboard"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-gradient-brand text-primary-foreground shadow-glow-primary">
            <ShieldCheck className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-body-sm font-semibold tracking-tight">
              Learnverse Admin
            </span>
            <span className="block truncate text-caption text-foreground-muted">
              Control center
            </span>
          </span>
        </Link>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-1.5 px-3 text-caption font-semibold uppercase tracking-wider text-foreground-muted">
          Manage
        </p>
        <div className="space-y-0.5">
          {ADMIN_PANEL_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className="lv-focus-ring group relative block rounded-lv"
            >
              {({ isActive }) => (
                <span
                  className={cn(
                    'relative flex h-10 items-center gap-3 rounded-lv px-3 text-body-sm font-medium transition-colors duration-fast',
                    isActive
                      ? 'text-primary'
                      : 'text-foreground-secondary hover:bg-background-subtle hover:text-foreground',
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId={indicatorId}
                      className="absolute inset-0 rounded-lv bg-primary/10"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      aria-hidden
                    >
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-primary" />
                    </motion.span>
                  ) : null}
                  <item.icon
                    className={cn(
                      'relative h-[18px] w-[18px] shrink-0 transition-transform duration-fast',
                      !isActive && 'group-hover:scale-105',
                    )}
                    aria-hidden
                  />
                  <span className="relative truncate">{item.label}</span>
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-border p-3">
        {user?.email ? (
          <p className="truncate px-2 pb-1 text-caption text-foreground-muted">{user.email}</p>
        ) : null}
        <Button asChild variant="ghost" size="sm" className="w-full justify-start">
          <Link to="/dashboard" onClick={onNavigate}>
            <ArrowLeft className="h-4 w-4" />
            <span className="ml-2">Back to app</span>
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          onClick={() => void onLogout()}
        >
          <LogOut className="h-4 w-4" />
          <span className="ml-2">Sign out</span>
        </Button>
      </div>
    </div>
  );
}
