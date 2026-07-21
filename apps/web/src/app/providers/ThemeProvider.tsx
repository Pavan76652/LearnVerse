import { useEffect, useRef, type ReactNode } from 'react';
import { applyTheme } from '@learnverse/ui';
import { ThemeContext, useThemeStore } from '@/hooks/useTheme';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const state = useThemeStore();
  const isFirstRender = useRef(true);

  useEffect(() => {
    // No cross-fade on initial load; only animate actual switches.
    applyTheme(state.theme, { animate: !isFirstRender.current });
    isFirstRender.current = false;

    if (state.theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [state.theme]);

  return <ThemeContext.Provider value={state}>{children}</ThemeContext.Provider>;
}
