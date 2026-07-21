import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ADMIN_ROLES, canAccessRoles, type UserRole } from '@learnverse/types';
import { Skeleton } from '@learnverse/ui';
import { useAuth } from '../hooks/useAuth';

export interface ProtectedRouteProps {
  children: ReactNode;
  /** Explicit learner roles allowed here. Admin roles always have full access. */
  allowedRoles?: readonly UserRole[];
  /** Destination for an authenticated user who lacks permission. */
  unauthorizedRedirect?: string;
}

/**
 * Authentication boundary with optional role authorization. Authentication
 * and authorization stay separate: unauthenticated users go to login, while
 * authenticated users without permission return to their safe home.
 */
export function ProtectedRoute({
  children,
  allowedRoles,
  unauthorizedRedirect = '/dashboard',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isInitialized, user } = useAuth();
  const location = useLocation();

  if (!isInitialized || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton variant="rectangular" width={200} height={40} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && (!user || !canAccessRoles(user.role, allowedRoles))) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return children;
}

/** Explicit reusable guard for all admin pages. */
export function AdminRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={ADMIN_ROLES} unauthorizedRedirect="/dashboard">
      {children}
    </ProtectedRoute>
  );
}

/** Reusable authorization boundary for role-specific controls inside a page. */
export function RoleGuard({
  children,
  allowedRoles,
  fallback = null,
}: {
  children: ReactNode;
  allowedRoles: readonly UserRole[];
  fallback?: ReactNode;
}) {
  const user = useAuth().user;
  return user && canAccessRoles(user.role, allowedRoles) ? children : fallback;
}
