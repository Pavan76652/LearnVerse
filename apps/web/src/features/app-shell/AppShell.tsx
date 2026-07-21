import { Button, SimpleTooltip, ThemeSwitcher, cn, EASE_OUT_EXPO } from '@learnverse/ui';
import { isAdminRole } from '@learnverse/types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronsLeft,
  ChevronsRight,
  Hammer,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/hooks/useAuth';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { resolveTheme, useTheme } from '../../hooks/useTheme';
import { prefetchRoute } from '../../app/router/prefetch';
import type { PaletteAction } from './CommandPalette';
import { LEARNER_NAV, type NavItem } from './nav-config';
import { ShellBreadcrumbs } from './ShellBreadcrumbs';
import {
  StudentNotificationBell,
  StudentNotificationCenter,
} from '../notifications';
import { AiMentorAssistant } from '../ai-mentor-engine';

const CommandPalette = lazy(() =>
  import('./CommandPalette').then((module) => ({ default: module.CommandPalette })),
);

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/analytics', label: 'Admin Dashboard', icon: ShieldCheck },
  { to: '/admin/courses', label: 'Course Builder', icon: Hammer },
];

const RAIL_WIDTH = 72;
const PANEL_WIDTH = 260;
const COLLAPSE_KEY = 'lv-sidebar-collapsed';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

function NavEntry({
  item,
  expanded,
  indicatorId,
  onNavigate,
}: {
  item: NavItem;
  expanded: boolean;
  indicatorId: string;
  onNavigate?: () => void;
}) {
  const link = (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      onPointerEnter={() => prefetchRoute(item.to)}
      onFocus={() => prefetchRoute(item.to)}
      aria-label={!expanded ? item.label : undefined}
      className="lv-focus-ring relative block rounded-lv"
    >
      {({ isActive }) => (
        <span
          className={cn(
            'relative flex h-10 items-center rounded-lv text-body-sm font-medium transition-colors duration-fast',
            expanded ? 'gap-3 px-3' : 'justify-center',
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
              !expanded && 'hover:scale-110',
            )}
            aria-hidden
          />
          {expanded ? <span className="relative truncate whitespace-nowrap">{item.label}</span> : null}
        </span>
      )}
    </NavLink>
  );

  if (!expanded) {
    return (
      <SimpleTooltip content={item.label} side="right" delayDuration={100}>
        {link}
      </SimpleTooltip>
    );
  }
  return link;
}

export function AppShell({ children }: { children?: ReactNode }) {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && localStorage.getItem(COLLAPSE_KEY) === '1',
  );
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(mobileOpen, mobileDrawerRef);

  const expanded = !collapsed || hovering;
  const isAdmin = isAdminRole(user?.role);
  const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1');
      return !value;
    });
    setHovering(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolveTheme(theme) === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  const onLogout = useCallback(async () => {
    await logout();
    void navigate('/login');
  }, [logout, navigate]);

  // Close overlays on route change
  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  // Keep the palette mounted after first open so exit animations still run.
  useEffect(() => {
    if (paletteOpen) setPaletteMounted(true);
  }, [paletteOpen]);

  // Global keyboard shortcuts: Ctrl/⌘K palette, Ctrl/⌘B sidebar, Esc closes drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((value) => !value);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && !isTypingTarget(e.target)) {
        e.preventDefault();
        toggleCollapsed();
        return;
      }
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCollapsed]);

  const paletteActions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'toggle-theme',
        label: resolveTheme(theme) === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
        hint: 'Theme',
        icon: resolveTheme(theme) === 'dark' ? Sun : Moon,
        run: toggleTheme,
      },
      {
        id: 'toggle-sidebar',
        label: collapsed ? 'Expand sidebar' : 'Collapse sidebar',
        hint: isMac ? '⌘B' : 'Ctrl B',
        icon: PanelLeft,
        run: toggleCollapsed,
      },
      { id: 'sign-out', label: 'Sign out', hint: 'Account', icon: LogOut, run: () => void onLogout() },
    ],
    [collapsed, isMac, onLogout, theme, toggleCollapsed, toggleTheme],
  );

  const renderNav = (isExpanded: boolean, indicatorId: string, onNavigate?: () => void) => (
    <>
      <div className="space-y-0.5">
        {LEARNER_NAV.map((item) => (
          <NavEntry
            key={item.to}
            item={item}
            expanded={isExpanded}
            indicatorId={indicatorId}
            onNavigate={onNavigate}
          />
        ))}
      </div>
      {isAdmin ? (
        <div className="mb-2 mt-4 border-t border-border pt-3">
          {isExpanded ? (
            <p className="mb-1.5 px-3 text-caption font-semibold uppercase tracking-wider text-foreground-muted">
              Admin
            </p>
          ) : (
            <div className="mx-auto mb-2 h-px w-6 bg-border" aria-hidden />
          )}
          <div className="space-y-0.5">
            {ADMIN_NAV.map((item) => (
              <NavEntry
                key={item.to}
                item={item}
                expanded={isExpanded}
                indicatorId={indicatorId}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Desktop sidebar: in-flow rail + overlay hover expansion */}
      <motion.aside
        className="sticky top-0 z-40 hidden h-screen shrink-0 lg:block"
        animate={{ width: collapsed ? RAIL_WIDTH : PANEL_WIDTH }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: EASE_OUT_EXPO }}
      >
        <motion.div
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          animate={{ width: expanded ? PANEL_WIDTH : RAIL_WIDTH }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT_EXPO }}
          className={cn(
            'absolute inset-y-0 left-0 flex flex-col overflow-hidden border-r border-border bg-surface/95 backdrop-blur-xl',
            collapsed && hovering && 'shadow-lv-xl',
          )}
        >
          <div className={cn('flex h-14 shrink-0 items-center border-b border-border', expanded ? 'px-4' : 'justify-center px-0')}>
            <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5" aria-label="LearnVerse dashboard">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-gradient-brand text-sm font-bold text-primary-foreground shadow-glow-primary">
                LV
              </span>
              {expanded ? (
                <span className="min-w-0">
                  <span className="block truncate text-body-sm font-semibold tracking-tight">Learnverse</span>
                </span>
              ) : null}
            </Link>
          </div>

          <nav aria-label="Learner" className={cn('flex-1 overflow-y-auto py-3', expanded ? 'px-3' : 'px-2.5')}>
            {renderNav(expanded, 'lv-nav-active-desktop')}
          </nav>

          <div className={cn('shrink-0 border-t border-border py-3', expanded ? 'px-3' : 'px-2.5')}>
            {expanded ? (
              <p className="mb-2 truncate px-2 text-caption text-foreground-muted">{user?.email}</p>
            ) : null}
            <div className={cn('flex items-center gap-1', expanded ? 'justify-between' : 'flex-col')}>
              {expanded ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-start"
                  onClick={() => void onLogout()}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="ml-2">Sign out</span>
                </Button>
              ) : (
                <SimpleTooltip content="Sign out" side="right" delayDuration={100}>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void onLogout()}
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </SimpleTooltip>
              )}
              <SimpleTooltip content={collapsed ? 'Expand sidebar (Ctrl B)' : 'Collapse sidebar (Ctrl B)'} side="right" delayDuration={100}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={toggleCollapsed}
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  aria-pressed={collapsed}
                >
                  {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
                </Button>
              </SimpleTooltip>
            </div>
          </div>
        </motion.div>
      </motion.aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur-xl lg:px-6">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link to="/" className="text-body-sm font-semibold lg:hidden">
            Learnverse
          </Link>

          <ShellBreadcrumbs className="hidden min-w-0 md:block" />

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="lv-focus-ring hidden h-8 items-center gap-2 rounded-lv border border-border bg-background-subtle/70 px-3 text-body-sm text-foreground-muted transition-colors duration-fast hover:bg-background-subtle hover:text-foreground sm:flex"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5" aria-hidden />
              <span>Search</span>
              <kbd className="rounded border border-border bg-surface px-1.5 text-caption">
                {isMac ? '⌘K' : 'Ctrl K'}
              </kbd>
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="sm:hidden"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </Button>
            <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="icon" />
            {isAuthenticated ? (
              <StudentNotificationBell
                open={notificationsOpen}
                onToggle={() => setNotificationsOpen((value) => !value)}
              />
            ) : null}
            {isAuthenticated ? (
              <Button asChild size="sm" variant="secondary">
                <Link to="/profile">{user?.displayName?.split(' ')[0] ?? 'Profile'}</Link>
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link to="/login">Sign in</Link>
              </Button>
            )}
          </div>
        </header>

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
                id="mobile-nav"
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                initial={reduceMotion ? { opacity: 0 } : { x: -300 }}
                animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { x: -300 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-[280px] flex-col border-r border-border bg-surface shadow-lv-xl"
              >
                <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
                  <Link to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lv bg-gradient-brand text-caption font-bold text-primary-foreground">
                      LV
                    </span>
                    <span className="text-body-sm font-semibold">Learnverse</span>
                  </Link>
                  <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <nav aria-label="Mobile learner" className="flex-1 overflow-y-auto p-3">
                  {renderNav(true, 'lv-nav-active-mobile', () => setMobileOpen(false))}
                </nav>
                <div className="shrink-0 border-t border-border p-3">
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
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <main id="main-content" className="flex-1">
          {children ?? <Outlet />}
        </main>
      </div>

      {paletteMounted ? (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={paletteActions} />
        </Suspense>
      ) : null}

      {isAuthenticated ? (
        <StudentNotificationCenter
          open={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
        />
      ) : null}

      {isAuthenticated ? <AiMentorAssistant /> : null}
    </div>
  );
}
