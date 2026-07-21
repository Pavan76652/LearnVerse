import { createContext, useContext } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isTheme, resolveAppearance, type Theme, type ThemeAppearance } from '@learnverse/ui';

export type { Theme };

export interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'learnverse-theme',
      // Drop unknown stored values (e.g. from older builds) back to system.
      merge: (persisted, current) => {
        const stored = (persisted as Partial<ThemeState> | undefined)?.theme;
        return { ...current, theme: isTheme(stored) ? stored : 'system' };
      },
    },
  ),
);

export const ThemeContext = createContext<ThemeState | null>(null);

export function useTheme(): ThemeState {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

/** Resolve any theme (including custom ones) to its light/dark appearance. */
export function resolveTheme(theme: Theme): ThemeAppearance {
  return resolveAppearance(theme);
}
