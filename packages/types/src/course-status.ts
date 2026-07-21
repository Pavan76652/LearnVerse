/**
 * Canonical course publishing lifecycle. This is the single source of truth for
 * course statuses across the API, admin UI, and student surfaces. Add a status
 * here (plus the Prisma enum + migration) and every consumer picks it up — no
 * status lists should be hardcoded anywhere else.
 */
export const COURSE_STATUSES = [
  'draft',
  'review',
  'coming_soon',
  'published',
  'archived',
] as const;

export type CourseStatus = (typeof COURSE_STATUSES)[number];

/** Semantic tone consumed by the design system (mapped to badge variants). */
export type CourseStatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'muted';

export interface CourseStatusMeta {
  value: CourseStatus;
  label: string;
  description: string;
  tone: CourseStatusTone;
  /**
   * Full learner access (enroll, open lessons, appear in “Available”).
   * Keep API learning endpoints aligned with this.
   */
  studentVisible: boolean;
  /**
   * Appears in the student catalog (Available and/or Coming Soon).
   * Draft / Review / Archived must never be catalog-visible.
   */
  catalogVisible: boolean;
}

export const COURSE_STATUS_META: Record<CourseStatus, CourseStatusMeta> = {
  draft: {
    value: 'draft',
    label: 'Draft',
    description: 'Work in progress. Not visible to students.',
    tone: 'neutral',
    studentVisible: false,
    catalogVisible: false,
  },
  review: {
    value: 'review',
    label: 'Review',
    description: 'Awaiting editorial review before publishing.',
    tone: 'info',
    studentVisible: false,
    catalogVisible: false,
  },
  coming_soon: {
    value: 'coming_soon',
    label: 'Coming Soon',
    description:
      'Prepared in admin. Hidden from learners while courseVisibility is published_only; shown as a teaser when published_and_coming_soon is enabled.',
    tone: 'warning',
    studentVisible: false,
    /** Eligible for catalog when platform courseVisibility includes Coming Soon. */
    catalogVisible: true,
  },
  published: {
    value: 'published',
    label: 'Published',
    description: 'Live and visible to all students.',
    tone: 'success',
    studentVisible: true,
    catalogVisible: true,
  },
  archived: {
    value: 'archived',
    label: 'Archived',
    description: 'Retired from the catalog. Hidden from students.',
    tone: 'muted',
    studentVisible: false,
    catalogVisible: false,
  },
};

/** Ordered list for rendering dropdowns and pipelines. */
export const COURSE_STATUS_ORDER: readonly CourseStatusMeta[] = COURSE_STATUSES.map(
  (status) => COURSE_STATUS_META[status],
);

export function getCourseStatusMeta(status: CourseStatus): CourseStatusMeta {
  return COURSE_STATUS_META[status];
}

export function isCourseStatus(value: string): value is CourseStatus {
  return (COURSE_STATUSES as readonly string[]).includes(value);
}

export function isStudentVisibleStatus(status: CourseStatus): boolean {
  return COURSE_STATUS_META[status].studentVisible;
}

export function isCatalogVisibleStatus(status: CourseStatus): boolean {
  return COURSE_STATUS_META[status].catalogVisible;
}

/** Statuses a learner may open and enroll in. Keep learning APIs aligned with this. */
export const STUDENT_VISIBLE_COURSE_STATUSES: readonly CourseStatus[] = COURSE_STATUSES.filter(
  isStudentVisibleStatus,
);

/** Statuses that may appear on the student catalog page (never Draft/Review/Archived). */
export const CATALOG_VISIBLE_COURSE_STATUSES: readonly CourseStatus[] = COURSE_STATUSES.filter(
  isCatalogVisibleStatus,
);
