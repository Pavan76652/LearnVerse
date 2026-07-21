import {
  DEFAULT_PLATFORM_SETTINGS,
  type PlatformSettings,
} from '@learnverse/types';

const STORAGE_KEY = 'learnverse-platform-settings';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Deep-merge persisted JSON with defaults so new fields never break older saves. */
export function normalizePlatformSettings(raw: unknown): PlatformSettings {
  if (!isObject(raw)) return structuredClone(DEFAULT_PLATFORM_SETTINGS);

  const email = isObject(raw.email) ? raw.email : {};
  const notifications = isObject(raw.notifications) ? raw.notifications : {};

  return {
    ...DEFAULT_PLATFORM_SETTINGS,
    ...raw,
    platformName:
      typeof raw.platformName === 'string' && raw.platformName.trim()
        ? raw.platformName.trim()
        : DEFAULT_PLATFORM_SETTINGS.platformName,
    logoUrl: typeof raw.logoUrl === 'string' ? raw.logoUrl : raw.logoUrl === null ? null : DEFAULT_PLATFORM_SETTINGS.logoUrl,
    theme: (raw.theme as PlatformSettings['theme']) ?? DEFAULT_PLATFORM_SETTINGS.theme,
    defaultTheme:
      (raw.defaultTheme as PlatformSettings['defaultTheme']) ?? DEFAULT_PLATFORM_SETTINGS.defaultTheme,
    defaultLanguage:
      (raw.defaultLanguage as PlatformSettings['defaultLanguage']) ??
      DEFAULT_PLATFORM_SETTINGS.defaultLanguage,
    maintenanceMode: Boolean(raw.maintenanceMode),
    courseVisibility:
      (raw.courseVisibility as PlatformSettings['courseVisibility']) ??
      DEFAULT_PLATFORM_SETTINGS.courseVisibility,
    email: {
      ...DEFAULT_PLATFORM_SETTINGS.email,
      ...email,
      smtpPort:
        typeof email.smtpPort === 'number' && Number.isFinite(email.smtpPort)
          ? email.smtpPort
          : DEFAULT_PLATFORM_SETTINGS.email.smtpPort,
      smtpSecure: Boolean(email.smtpSecure ?? DEFAULT_PLATFORM_SETTINGS.email.smtpSecure),
    },
    notifications: {
      ...DEFAULT_PLATFORM_SETTINGS.notifications,
      ...notifications,
      emailDigest: Boolean(notifications.emailDigest ?? DEFAULT_PLATFORM_SETTINGS.notifications.emailDigest),
      newUserWelcome: Boolean(
        notifications.newUserWelcome ?? DEFAULT_PLATFORM_SETTINGS.notifications.newUserWelcome,
      ),
      coursePublishAlerts: Boolean(
        notifications.coursePublishAlerts ?? DEFAULT_PLATFORM_SETTINGS.notifications.coursePublishAlerts,
      ),
      maintenanceAlerts: Boolean(
        notifications.maintenanceAlerts ?? DEFAULT_PLATFORM_SETTINGS.notifications.maintenanceAlerts,
      ),
      weeklyAdminSummary: Boolean(
        notifications.weeklyAdminSummary ?? DEFAULT_PLATFORM_SETTINGS.notifications.weeklyAdminSummary,
      ),
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

export function loadPlatformSettings(): PlatformSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PLATFORM_SETTINGS);
    return normalizePlatformSettings(JSON.parse(raw) as unknown);
  } catch {
    return structuredClone(DEFAULT_PLATFORM_SETTINGS);
  }
}

export function savePlatformSettings(settings: PlatformSettings): PlatformSettings {
  const next: PlatformSettings = {
    ...normalizePlatformSettings(settings),
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function resetPlatformSettings(): PlatformSettings {
  const next = structuredClone(DEFAULT_PLATFORM_SETTINGS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
