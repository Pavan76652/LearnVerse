/** Design system token constants for programmatic use */

export * from './motion.js';

export const colors = {
  primary: '#2563EB',
  secondary: '#7C3AED',
  accent: '#06B6D4',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#0EA5E9',
  backgroundLight: '#F8FAFC',
  backgroundDark: '#0F172A',
} as const;

export const gradients = {
  brand: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
  accent: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)',
  success: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
} as const;

export const spacing = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
} as const;

export const typography = {
  fontFamily: {
    sans: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  fontSize: {
    displayLg: '3rem',
    displayMd: '2.25rem',
    h1: '1.875rem',
    h2: '1.5rem',
    h3: '1.25rem',
    h4: '1.125rem',
    bodyLg: '1.125rem',
    body: '1rem',
    bodySm: '0.875rem',
    caption: '0.75rem',
    label: '0.875rem',
  },
} as const;

export const radius = {
  sm: '0.375rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  '2xl': '1.25rem',
  full: '9999px',
} as const;

export const animation = {
  duration: {
    instant: '100ms',
    fast: '150ms',
    normal: '250ms',
    slow: '350ms',
    slower: '500ms',
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    outExpo: 'cubic-bezier(0.22, 1, 0.36, 1)',
    inOutSoft: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
} as const;
