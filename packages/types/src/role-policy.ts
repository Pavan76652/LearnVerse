import type { UserRole } from './user.js';

/**
 * Role groups are the single source of truth for authorization decisions.
 * Legacy instructor/super-admin roles remain supported so existing accounts
 * continue to work while the product-facing roles are Student and Admin.
 */
export const LEARNER_ROLES = ['student', 'instructor'] as const satisfies readonly UserRole[];
export const ADMIN_ROLES = ['admin', 'super_admin'] as const satisfies readonly UserRole[];

export type LearnerRole = (typeof LEARNER_ROLES)[number];
export type AdminRole = (typeof ADMIN_ROLES)[number];

export function isAdminRole(role: UserRole | null | undefined): role is AdminRole {
  return role != null && (ADMIN_ROLES as readonly UserRole[]).includes(role);
}

export function isLearnerRole(role: UserRole | null | undefined): role is LearnerRole {
  return role != null && (LEARNER_ROLES as readonly UserRole[]).includes(role);
}

/**
 * Checks an explicit allow-list. Admin roles intentionally have full access
 * to authenticated application areas, while learner roles require a match.
 */
export function canAccessRoles(
  role: UserRole | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  if (!role) return false;
  return isAdminRole(role) || allowedRoles.includes(role);
}
