import { useEffect, useState } from 'react';
import type { VisualizationTheme } from '../types/index.js';

export function useVisualizationTheme(forced?: VisualizationTheme): VisualizationTheme {
  const [theme, setTheme] = useState<VisualizationTheme>(() => forced ?? readTheme());

  useEffect(() => {
    if (forced) {
      setTheme(forced);
      return;
    }

    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => observer.disconnect();
  }, [forced]);

  return theme;
}

function readTheme(): VisualizationTheme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export const vizColors = {
  light: {
    node: '#6366f1',
    nodeBg: '#eef2ff',
    edge: '#94a3b8',
    text: '#0f172a',
    muted: '#64748b',
    highlight: '#f59e0b',
    success: '#22c55e',
    surface: '#f8fafc',
    border: '#e2e8f0',
  },
  dark: {
    node: '#818cf8',
    nodeBg: '#1e1b4b',
    edge: '#475569',
    text: '#f1f5f9',
    muted: '#94a3b8',
    highlight: '#fbbf24',
    success: '#4ade80',
    surface: '#0f172a',
    border: '#334155',
  },
} as const;

export function getVizColors(theme: VisualizationTheme) {
  return vizColors[theme];
}

/** @deprecated Use getVizColors(theme) in non-component helpers */
export function useVizColors(theme: VisualizationTheme) {
  return getVizColors(theme);
}
