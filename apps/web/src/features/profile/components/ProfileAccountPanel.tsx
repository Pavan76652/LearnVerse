import type { FormEvent } from 'react';
import { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
  applyTheme,
} from '@learnverse/ui';
import type { Theme } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { changePassword, resendVerification } from '../../auth/api/auth-api';

export interface ProfileAccountPanelProps {
  displayName: string;
  username: string;
  bio: string;
  emailVerified: boolean;
  theme: Theme;
  onProfileSaved: (values: { displayName: string; username: string; bio: string }) => Promise<void>;
}

export function ProfileAccountPanel({
  displayName: initialName,
  username: initialUsername,
  bio: initialBio,
  emailVerified,
  theme,
  onProfileSaved,
}: ProfileAccountPanelProps) {
  const [displayName, setDisplayName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [bio, setBio] = useState(initialBio);
  const [isSaving, setIsSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onProfileSaved({
        displayName,
        username,
        bio,
      });
      applyTheme(theme);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setIsChangingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await resendVerification();
      toast.success('Verification email sent');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <Tabs defaultValue="profile">
      <TabsList>
        <TabsTrigger value="profile">Edit profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card className="border-border/60 bg-surface/80 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Profile information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <Input
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
              {!emailVerified && (
                <Button type="button" variant="outline" onClick={handleResendVerification}>
                  Resend verification email
                </Button>
              )}
              <Button type="submit" isLoading={isSaving}>
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security">
        <Card className="border-border/60 bg-surface/80 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                label="New password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" isLoading={isChangingPassword}>
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
