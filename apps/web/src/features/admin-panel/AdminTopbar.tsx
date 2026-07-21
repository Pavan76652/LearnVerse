import { Badge, Button, ThemeSwitcher } from '@learnverse/ui';
import { Bell, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../auth/hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { adminSectionLabel } from './admin-nav';

export interface AdminTopbarProps {
  onOpenMobileNav: () => void;
  onToggleNotifications: () => void;
  notificationsOpen: boolean;
}

/**
 * Admin Panel topbar — current section title on the left; notifications,
 * theme, and the signed-in admin identity on the right.
 */
export function AdminTopbar({
  onOpenMobileNav,
  onToggleNotifications,
  notificationsOpen,
}: AdminTopbarProps) {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur-xl lg:px-6">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open admin navigation"
        aria-controls="admin-mobile-nav"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Not a heading: each admin page renders its own h1. */}
      <div className="flex min-w-0 items-baseline gap-2" aria-hidden>
        <p className="truncate text-body-sm font-semibold text-foreground">
          {adminSectionLabel(location.pathname)}
        </p>
        <span className="hidden text-caption text-foreground-muted sm:block">Admin Panel</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleNotifications}
          aria-label="Notifications"
          aria-pressed={notificationsOpen}
        >
          <Bell className="h-4 w-4" />
        </Button>
        <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="icon" />
        {user ? (
          <span className="hidden items-center gap-2 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-brand text-caption font-bold text-primary-foreground">
              {(user.displayName || user.email).slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden min-w-0 md:block">
              <span className="block max-w-[140px] truncate text-body-sm font-medium leading-tight text-foreground">
                {user.displayName}
              </span>
            </span>
            <Badge variant="outline" className="hidden md:inline-flex">
              {user.role.replace('_', ' ')}
            </Badge>
          </span>
        ) : null}
      </div>
    </header>
  );
}
