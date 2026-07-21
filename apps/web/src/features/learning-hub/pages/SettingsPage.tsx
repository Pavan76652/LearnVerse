import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Text,
  ThemeSwitcher,
} from '@learnverse/ui';
import { Bell, KeyRound, Mail, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../../hooks/useTheme';
import { useAuth } from '../../auth/hooks/useAuth';

const SETTINGS_KEY = 'learnverse-settings';

interface NotificationSettings {
  emailDigest: boolean;
  lessonReminders: boolean;
  achievementAlerts: boolean;
  weeklyProgress: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  emailDigest: true,
  lessonReminders: true,
  achievementAlerts: true,
  weeklyProgress: false,
};

function loadSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: NotificationSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lv border border-border bg-background p-4">
      <div>
        <Text className="font-medium">{label}</Text>
        <Text size="sm" className="mt-0.5 text-foreground-muted">
          {description}
        </Text>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-primary"
      />
    </label>
  );
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationSettings>(loadSettings);

  useEffect(() => {
    saveSettings(notifications);
  }, [notifications]);

  const updateNotification = (key: keyof NotificationSettings, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Container className="space-y-8 py-8">
      <div>
        <Heading level={1}>Settings</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Manage your account, appearance, and notification preferences.
        </Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-surface">
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <Text size="sm" className="mb-4 text-foreground-muted">
              Choose light, dark, or system theme.
            </Text>
            <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="segmented" />
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.email ? (
              <div className="flex items-center gap-3 rounded-lv border border-border bg-background p-4">
                <Mail className="h-5 w-5 text-foreground-muted" />
                <div>
                  <Text size="sm" className="text-foreground-muted">
                    Email
                  </Text>
                  <Text>{user.email}</Text>
                </div>
              </div>
            ) : null}
            <Link
              to="/profile"
              className="flex items-center gap-3 rounded-lv border border-border bg-background p-4 transition-colors hover:border-primary/40"
            >
              <User className="h-5 w-5 text-primary" />
              <div>
                <Text className="font-medium">Profile settings</Text>
                <Text size="sm" className="text-foreground-muted">
                  Update display name, bio, and avatar
                </Text>
              </div>
            </Link>
            <Link
              to="/forgot-password"
              className="flex items-center gap-3 rounded-lv border border-border bg-background p-4 transition-colors hover:border-primary/40"
            >
              <KeyRound className="h-5 w-5 text-primary" />
              <div>
                <Text className="font-medium">Password reset</Text>
                <Text size="sm" className="text-foreground-muted">
                  Change or recover your password
                </Text>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-surface">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Notification preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ToggleRow
            label="Email digest"
            description="Weekly summary of your learning activity"
            checked={notifications.emailDigest}
            onChange={(v) => updateNotification('emailDigest', v)}
          />
          <ToggleRow
            label="Lesson reminders"
            description="Nudge when you haven't studied in a while"
            checked={notifications.lessonReminders}
            onChange={(v) => updateNotification('lessonReminders', v)}
          />
          <ToggleRow
            label="Achievement alerts"
            description="Notify when you unlock badges or milestones"
            checked={notifications.achievementAlerts}
            onChange={(v) => updateNotification('achievementAlerts', v)}
          />
          <ToggleRow
            label="Weekly progress report"
            description="Detailed progress breakdown every Sunday"
            checked={notifications.weeklyProgress}
            onChange={(v) => updateNotification('weeklyProgress', v)}
          />
        </CardContent>
      </Card>
    </Container>
  );
}
