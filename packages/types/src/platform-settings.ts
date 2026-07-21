/**
 * Canonical platform settings shape for the admin Platform Settings page.
 * Persist via API when available; clients may cache the same structure locally.
 */

export type PlatformThemeId =
  | 'system'
  | 'light'
  | 'dark'
  | 'cyber'
  | 'glass'
  | 'ocean'
  | 'midnight';

export type PlatformLanguage = 'en' | 'hi' | 'es' | 'fr' | 'de' | 'pt';

/** Controls which course statuses students see in the catalog. */
export type CourseVisibilityMode = 'published_only' | 'published_and_coming_soon';

export interface PlatformEmailSettings {
  fromName: string;
  fromEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  /** Stored as empty string when unset; never echo secrets to the UI after save in production APIs. */
  smtpPassword: string;
}

export interface PlatformNotificationSettings {
  emailDigest: boolean;
  newUserWelcome: boolean;
  coursePublishAlerts: boolean;
  maintenanceAlerts: boolean;
  weeklyAdminSummary: boolean;
}

export interface PlatformSettings {
  platformName: string;
  logoUrl: string | null;
  /** Active brand / preview theme for the platform shell. */
  theme: PlatformThemeId;
  /** Theme assigned to new learner accounts by default. */
  defaultTheme: PlatformThemeId;
  defaultLanguage: PlatformLanguage;
  maintenanceMode: boolean;
  courseVisibility: CourseVisibilityMode;
  email: PlatformEmailSettings;
  notifications: PlatformNotificationSettings;
  updatedAt: string | null;
}

export const PLATFORM_LANGUAGES: ReadonlyArray<{ value: PlatformLanguage; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'pt', label: 'Portuguese' },
];

export const COURSE_VISIBILITY_OPTIONS: ReadonlyArray<{
  value: CourseVisibilityMode;
  label: string;
  description: string;
}> = [
  {
    value: 'published_only',
    label: 'Published only',
    description: 'Students see only published courses.',
  },
  {
    value: 'published_and_coming_soon',
    label: 'Published + Coming Soon',
    description: 'Students see live courses and Coming Soon teasers.',
  },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: 'LearnVerse',
  logoUrl: null,
  theme: 'system',
  defaultTheme: 'system',
  defaultLanguage: 'en',
  maintenanceMode: false,
  /** V1 launch: students only see Published courses until Admin enables Coming Soon. */
  courseVisibility: 'published_only',
  email: {
    fromName: 'LearnVerse',
    fromEmail: 'noreply@learnverse.app',
    smtpHost: '',
    smtpPort: 587,
    smtpSecure: true,
    smtpUser: '',
    smtpPassword: '',
  },
  notifications: {
    emailDigest: true,
    newUserWelcome: true,
    coursePublishAlerts: true,
    maintenanceAlerts: true,
    weeklyAdminSummary: false,
  },
  updatedAt: null,
};
