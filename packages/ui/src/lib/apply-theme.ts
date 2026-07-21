/**
 * LearnVerse theme engine.
 *
 * Every theme is a set of CSS-variable overrides scoped to
 * `[data-theme='<id>']` (see styles/tokens.css + styles/themes.css).
 * Dark-derived themes also receive the `.dark` class so they inherit the
 * full dark token set and Tailwind `dark:` variants — no duplicated colors.
 */

export type ThemeAppearance = 'light' | 'dark';

/** All selectable themes. `system` follows the OS light/dark preference. */
export type Theme = 'system' | 'light' | 'dark' | 'cyber' | 'glass' | 'ocean' | 'midnight';

export interface ThemeDefinition {
  id: Exclude<Theme, 'system'>;
  label: string;
  description: string;
  appearance: ThemeAppearance;
  /** Swatch colors for theme pickers: [background, primary, accent]. */
  preview: [string, string, string];
}

export const THEME_DEFINITIONS: readonly ThemeDefinition[] = [
  {
    id: 'light',
    label: 'Light',
    description: 'Clean and bright — the default day theme.',
    appearance: 'light',
    preview: ['#f8fafc', '#2563eb', '#06b6d4'],
  },
  {
    id: 'dark',
    label: 'Dark',
    description: 'Comfortable low-light slate theme.',
    appearance: 'dark',
    preview: ['#0f172a', '#3b82f6', '#22d3ee'],
  },
  {
    id: 'cyber',
    label: 'Cyber',
    description: 'Neon magenta and cyan on near-black.',
    appearance: 'dark',
    preview: ['#0a0118', '#e879f9', '#22d3ee'],
  },
  {
    id: 'glass',
    label: 'Glass',
    description: 'Frosted translucent surfaces over a soft gradient.',
    appearance: 'light',
    preview: ['#eef2ff', '#4f46e5', '#0ea5e9'],
  },
  {
    id: 'ocean',
    label: 'Ocean',
    description: 'Deep-sea blues with teal highlights.',
    appearance: 'dark',
    preview: ['#04222e', '#2dd4bf', '#38bdf8'],
  },
  {
    id: 'midnight',
    label: 'Midnight',
    description: 'Near-black indigo for late-night focus.',
    appearance: 'dark',
    preview: ['#070812', '#818cf8', '#c084fc'],
  },
] as const;

export const THEME_IDS = ['system', ...THEME_DEFINITIONS.map((t) => t.id)] as readonly Theme[];

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEME_IDS as readonly string[]).includes(value);
}

export function getThemeDefinition(theme: Exclude<Theme, 'system'>): ThemeDefinition {
  return THEME_DEFINITIONS.find((t) => t.id === theme) ?? THEME_DEFINITIONS[0]!;
}

/** Resolve any theme (including `system`) to its light/dark appearance. */
export function resolveAppearance(theme: Theme): ThemeAppearance {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return getThemeDefinition(theme).appearance;
}

const SWITCH_CLASS = 'lv-theme-switching';
let switchTimer: ReturnType<typeof setTimeout> | undefined;

export interface ApplyThemeOptions {
  /** Cross-fade colors while switching. Defaults to true (skipped for reduced motion). */
  animate?: boolean;
}

/**
 * Apply a theme to the document:
 * sets `data-theme`, toggles the `.dark` class for dark-derived themes,
 * and cross-fades colors unless the user prefers reduced motion.
 */
export function applyTheme(theme: Theme, options: ApplyThemeOptions = {}): void {
  const root = document.documentElement;
  const resolvedId = theme === 'system' ? resolveAppearance(theme) : theme;
  const appearance = resolveAppearance(theme);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ((options.animate ?? true) && !reduceMotion) {
    root.classList.add(SWITCH_CLASS);
    if (switchTimer) clearTimeout(switchTimer);
    switchTimer = setTimeout(() => root.classList.remove(SWITCH_CLASS), 400);
  }

  root.classList.remove('light', 'dark');
  root.classList.add(appearance);
  root.setAttribute('data-theme', resolvedId);
}
