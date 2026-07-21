import { lazy } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../auth/hooks/useAuth';

const AppShell = lazy(() => import('./AppShell').then((module) => ({ default: module.AppShell })));
const PublicShell = lazy(() =>
  import('./PublicShell').then((module) => ({ default: module.PublicShell })),
);

/** Keeps authenticated learners in AppShell on browse routes. */
export function AdaptiveShell() {
  const { isAuthenticated, isInitialized } = useAuth();

  if (!isInitialized) {
    return <div className="min-h-screen bg-background" />;
  }

  if (isAuthenticated) {
    return (
      <AppShell>
        <Outlet />
      </AppShell>
    );
  }

  return <PublicShell />;
}
