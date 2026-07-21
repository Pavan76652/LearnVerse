import { Button, ThemeSwitcher, cn } from '@learnverse/ui';
import { motion } from 'framer-motion';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { prefetchRoute } from '../../app/router/prefetch';
import { PUBLIC_NAV } from './nav-config';

export function PublicShell() {
  const { isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="lv-focus-ring flex items-center gap-2 rounded-lv font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              LV
            </span>
            Learnverse
          </Link>
          <nav aria-label="Public" className="hidden items-center gap-1 md:flex">
            {PUBLIC_NAV.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onPointerEnter={() => prefetchRoute(l.to)}
                onFocus={() => prefetchRoute(l.to)}
                className="lv-focus-ring relative rounded-lv"
              >
                {({ isActive }) => (
                  <span
                    className={cn(
                      'relative block rounded-lv px-3 py-2 text-body-sm font-medium transition-colors duration-fast',
                      isActive ? 'text-primary' : 'text-foreground-secondary hover:text-foreground',
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="lv-public-nav-active"
                        className="absolute inset-0 rounded-lv bg-primary/10"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        aria-hidden
                      />
                    ) : null}
                    <span className="relative">{l.label}</span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="icon" />
            {isAuthenticated ? (
              <Button asChild size="sm">
                <Link
                  to="/dashboard"
                  onPointerEnter={() => prefetchRoute('/dashboard')}
                  onFocus={() => prefetchRoute('/dashboard')}
                >
                  Dashboard
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost">
                  <Link
                    to="/login"
                    onPointerEnter={() => prefetchRoute('/login')}
                    onFocus={() => prefetchRoute('/login')}
                  >
                    Sign in
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link
                    to="/register"
                    onPointerEnter={() => prefetchRoute('/register')}
                    onFocus={() => prefetchRoute('/register')}
                  >
                    Get started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main id="main-content">
        <Outlet />
      </main>
    </div>
  );
}
