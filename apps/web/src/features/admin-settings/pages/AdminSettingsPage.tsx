import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Input,
  Skeleton,
  Text,
  ThemePicker,
  toast,
} from '@learnverse/ui';
import type { Theme } from '@learnverse/ui';
import {
  COURSE_VISIBILITY_OPTIONS,
  DEFAULT_PLATFORM_SETTINGS,
  PLATFORM_LANGUAGES,
  type CourseVisibilityMode,
  type PlatformLanguage,
  type PlatformSettings,
  type PlatformThemeId,
} from '@learnverse/types';
import {
  Bell,
  Eye,
  Globe,
  Mail,
  Palette,
  RotateCcw,
  Save,
  Settings2,
  ShieldAlert,
} from 'lucide-react';
import { AdminPageHeader } from '../../admin-panel';
import {
  getPlatformSettings,
  resetPlatformSettingsToDefaults,
  updatePlatformSettings,
} from '../api/settings-api';
import { SettingLogoField } from '../components/SettingLogoField';
import { SettingSelectField } from '../components/SettingSelectField';
import { SettingToggleRow } from '../components/SettingToggleRow';
import { SettingsSection } from '../components/SettingsSection';

const THEME_OPTIONS: Array<{ value: PlatformThemeId; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'cyber', label: 'Cyber' },
  { value: 'glass', label: 'Glass' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'midnight', label: 'Midnight' },
];

function cloneSettings(settings: PlatformSettings): PlatformSettings {
  return structuredClone(settings);
}

function isDirty(current: PlatformSettings, saved: PlatformSettings): boolean {
  return JSON.stringify(current) !== JSON.stringify(saved);
}

/** Admin-only Platform Settings page. Does not touch student preferences. */
export function AdminSettingsPage() {
  const [draft, setDraft] = useState<PlatformSettings>(() => cloneSettings(DEFAULT_PLATFORM_SETTINGS));
  const [saved, setSaved] = useState<PlatformSettings>(() => cloneSettings(DEFAULT_PLATFORM_SETTINGS));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    let active = true;
    void getPlatformSettings().then((settings) => {
      if (!active) return;
      setDraft(cloneSettings(settings));
      setSaved(cloneSettings(settings));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const dirty = useMemo(() => isDirty(draft, saved), [draft, saved]);

  const patch = <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const patchEmail = <K extends keyof PlatformSettings['email']>(
    key: K,
    value: PlatformSettings['email'][K],
  ) => {
    setDraft((prev) => ({ ...prev, email: { ...prev.email, [key]: value } }));
  };

  const patchNotification = <K extends keyof PlatformSettings['notifications']>(
    key: K,
    value: PlatformSettings['notifications'][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value },
    }));
  };

  const onSave = async () => {
    if (!draft.platformName.trim()) {
      toast.error('Platform name is required');
      return;
    }
    setSaving(true);
    try {
      const next = await updatePlatformSettings({
        ...draft,
        platformName: draft.platformName.trim(),
      });
      setDraft(cloneSettings(next));
      setSaved(cloneSettings(next));
      toast.success('Platform settings saved');
    } catch {
      toast.error('Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  const onReset = async () => {
    setResetting(true);
    try {
      const next = await resetPlatformSettingsToDefaults();
      setDraft(cloneSettings(next));
      setSaved(cloneSettings(next));
      toast.success('Settings reset to defaults');
    } catch {
      toast.error('Could not reset settings');
    } finally {
      setResetting(false);
    }
  };

  const onDiscard = () => {
    setDraft(cloneSettings(saved));
    toast.message('Changes discarded');
  };

  return (
    <>
      <div className="space-y-8">
        <AdminPageHeader
          title="Platform Settings"
          description="Configure branding, availability, email, and catalog visibility for LearnVerse."
          actions={
            <>
              {dirty ? <Badge variant="warning">Unsaved changes</Badge> : null}
              {saved.updatedAt ? (
                <Text size="caption" className="text-foreground-muted">
                  Last saved {new Date(saved.updatedAt).toLocaleString()}
                </Text>
              ) : null}
            </>
          }
        />

        {loading ? (
          <div className="space-y-6" aria-busy aria-label="Loading settings">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={180} className="rounded-2xl" />
            ))}
            <span className="sr-only" role="status">
              Loading settings…
            </span>
          </div>
        ) : (
          <div className="space-y-6">
            <SettingsSection
              title="Branding"
              description="Platform identity shown across the admin experience."
              icon={<Settings2 className="h-4 w-4" />}
            >
              <Input
                label="Platform Name"
                value={draft.platformName}
                onChange={(event) => patch('platformName', event.target.value)}
                placeholder="LearnVerse"
                required
              />
              <SettingLogoField logoUrl={draft.logoUrl} onChange={(url) => patch('logoUrl', url)} />
            </SettingsSection>

            <SettingsSection
              title="Theme"
              description="Brand theme used for platform previews and marketing surfaces."
              icon={<Palette className="h-4 w-4" />}
            >
              <SettingToggleRow
                id="theme-system"
                label="Follow system preference"
                description="When enabled, the platform theme tracks the visitor’s OS light/dark mode."
                checked={draft.theme === 'system'}
                onChange={(checked) => patch('theme', checked ? 'system' : 'light')}
              />
              <ThemePicker
                theme={(draft.theme === 'system' ? 'light' : draft.theme) as Theme}
                onThemeChange={(theme) => patch('theme', theme as PlatformThemeId)}
                className={draft.theme === 'system' ? 'pointer-events-none opacity-50' : undefined}
              />
            </SettingsSection>

            <div className="grid gap-6 lg:grid-cols-2">
              <SettingsSection
                title="Defaults"
                description="Applied to new learner accounts."
                icon={<Globe className="h-4 w-4" />}
              >
                <SettingSelectField
                  id="default-theme"
                  label="Default Theme"
                  value={draft.defaultTheme}
                  options={THEME_OPTIONS}
                  onChange={(value) => patch('defaultTheme', value as PlatformThemeId)}
                />
                <SettingSelectField
                  id="default-language"
                  label="Default Language"
                  value={draft.defaultLanguage}
                  options={[...PLATFORM_LANGUAGES]}
                  onChange={(value) => patch('defaultLanguage', value as PlatformLanguage)}
                />
              </SettingsSection>

              <SettingsSection
                title="Availability"
                description="Control platform access and catalog exposure."
                icon={<ShieldAlert className="h-4 w-4" />}
              >
                <SettingToggleRow
                  id="maintenance-mode"
                  label="Maintenance Mode"
                  description="When enabled, students see a maintenance screen instead of the learning app."
                  checked={draft.maintenanceMode}
                  onChange={(checked) => patch('maintenanceMode', checked)}
                />
                <SettingSelectField
                  id="course-visibility"
                  label="Course Visibility"
                  value={draft.courseVisibility}
                  options={COURSE_VISIBILITY_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  onChange={(value) => patch('courseVisibility', value as CourseVisibilityMode)}
                  hint={
                    COURSE_VISIBILITY_OPTIONS.find((option) => option.value === draft.courseVisibility)
                      ?.description
                  }
                />
                <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-background-subtle/40 px-3 py-2.5 text-caption text-foreground-muted">
                  <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  Student catalog is enforced server-side (Published only for beta). Draft, Review, and
                  Archived are never shown. Coming Soon appears only after platform visibility is wired to
                  the API.
                </div>
              </SettingsSection>
            </div>

            <SettingsSection
              title="Email Settings"
              description="Outbound mail configuration for digests and transactional messages."
              icon={<Mail className="h-4 w-4" />}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="From Name"
                  value={draft.email.fromName}
                  onChange={(event) => patchEmail('fromName', event.target.value)}
                />
                <Input
                  label="From Email"
                  type="email"
                  value={draft.email.fromEmail}
                  onChange={(event) => patchEmail('fromEmail', event.target.value)}
                />
                <Input
                  label="SMTP Host"
                  value={draft.email.smtpHost}
                  placeholder="smtp.example.com"
                  onChange={(event) => patchEmail('smtpHost', event.target.value)}
                />
                <Input
                  label="SMTP Port"
                  type="number"
                  value={String(draft.email.smtpPort)}
                  onChange={(event) =>
                    patchEmail('smtpPort', Number.parseInt(event.target.value, 10) || 0)
                  }
                />
                <Input
                  label="SMTP Username"
                  value={draft.email.smtpUser}
                  autoComplete="off"
                  onChange={(event) => patchEmail('smtpUser', event.target.value)}
                />
                <Input
                  label="SMTP Password"
                  type="password"
                  value={draft.email.smtpPassword}
                  autoComplete="new-password"
                  onChange={(event) => patchEmail('smtpPassword', event.target.value)}
                />
              </div>
              <SettingToggleRow
                id="smtp-secure"
                label="Use TLS / SSL"
                description="Encrypt the SMTP connection (recommended for ports 465 and 587)."
                checked={draft.email.smtpSecure}
                onChange={(checked) => patchEmail('smtpSecure', checked)}
              />
            </SettingsSection>

            <SettingsSection
              title="Notification Settings"
              description="Choose which platform emails administrators and learners receive."
              icon={<Bell className="h-4 w-4" />}
            >
              <SettingToggleRow
                id="notif-digest"
                label="Email digest"
                description="Periodic learning digest for students who opt in."
                checked={draft.notifications.emailDigest}
                onChange={(checked) => patchNotification('emailDigest', checked)}
              />
              <SettingToggleRow
                id="notif-welcome"
                label="New user welcome"
                description="Send a welcome email when a learner registers."
                checked={draft.notifications.newUserWelcome}
                onChange={(checked) => patchNotification('newUserWelcome', checked)}
              />
              <SettingToggleRow
                id="notif-publish"
                label="Course publish alerts"
                description="Notify admins when a course is published or unpublished."
                checked={draft.notifications.coursePublishAlerts}
                onChange={(checked) => patchNotification('coursePublishAlerts', checked)}
              />
              <SettingToggleRow
                id="notif-maintenance"
                label="Maintenance alerts"
                description="Email admins when maintenance mode is toggled."
                checked={draft.notifications.maintenanceAlerts}
                onChange={(checked) => patchNotification('maintenanceAlerts', checked)}
              />
              <SettingToggleRow
                id="notif-weekly"
                label="Weekly admin summary"
                description="Monday morning snapshot of enrollments, completions, and DAU."
                checked={draft.notifications.weeklyAdminSummary}
                onChange={(checked) => patchNotification('weeklyAdminSummary', checked)}
              />
            </SettingsSection>

            <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-border/70 bg-surface/95 p-3 shadow-lv-lg backdrop-blur">
              <Button
                type="button"
                variant="ghost"
                disabled={!dirty || saving || resetting}
                onClick={onDiscard}
              >
                Discard
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving || resetting}
                onClick={() => void onReset()}
              >
                <RotateCcw className="h-4 w-4" />
                <span className="ml-1.5">Reset</span>
              </Button>
              <Button
                type="button"
                disabled={!dirty || saving || resetting}
                isLoading={saving}
                onClick={() => void onSave()}
              >
                <Save className="h-4 w-4" />
                <span className="ml-1.5">Save</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
