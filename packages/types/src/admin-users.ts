import type { User, UserRole } from './user.js';

/** Admin list filters for `GET /users`. */
export interface AdminUserListQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  /** `active` | `inactive` — omit for all non-deleted accounts. */
  status?: 'active' | 'inactive';
}

export interface AdminUserLearningContext {
  courseId: string | null;
  courseTitle: string | null;
  lessonId: string | null;
  lessonTitle: string | null;
}

/**
 * Admin user row — core User fields plus learning context for the
 * User Management table.
 */
export interface AdminUserListItem extends User {
  xp: number;
  currentCourseId: string | null;
  currentCourseTitle: string | null;
  currentLessonId: string | null;
  currentLessonTitle: string | null;
}

export interface AdminUserListResult {
  items: AdminUserListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdateUserStatusRequest {
  isActive: boolean;
}
