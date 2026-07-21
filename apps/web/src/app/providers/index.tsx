import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Skeleton, ToastProvider } from '@learnverse/ui';
import { AchievementUnlockOverlay } from '../../features/achievement-engine';
import { AuthProvider } from '../../features/auth/providers/AuthProvider';
import { DailyMissionCompleteOverlay } from '../../features/daily-mission-engine';
import { LevelUpOverlay } from '../../features/level-engine';
import { StreakCelebrationOverlay } from '../../features/streak-engine';
import { XpGainToaster } from '../../features/xp-engine';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';

interface AppProvidersProps {
  children: ReactNode;
}

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Skeleton variant="rectangular" width={120} height={32} />
    </div>
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthProvider>
          <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
          <ToastProvider />
          <XpGainToaster />
          <LevelUpOverlay />
          <AchievementUnlockOverlay />
          <DailyMissionCompleteOverlay />
          <StreakCelebrationOverlay />
        </AuthProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
