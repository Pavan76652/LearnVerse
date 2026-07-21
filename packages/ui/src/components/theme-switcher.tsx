import { Check, Monitor, Moon, Palette, Sun, Waves, Zap, Sparkles, MoonStar } from 'lucide-react';
import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import {
  THEME_DEFINITIONS,
  getThemeDefinition,
  type Theme,
  type ThemeDefinition,
} from '../lib/apply-theme.js';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown';

export type { Theme };

const THEME_ICONS: Record<Theme, typeof Sun> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
  cyber: Zap,
  glass: Sparkles,
  ocean: Waves,
  midnight: MoonStar,
};

function ThemeSwatch({ definition }: { definition: ThemeDefinition }) {
  return (
    <span
      aria-hidden
      className="flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-border"
    >
      {definition.preview.map((color) => (
        <span key={color} className="h-full w-1/3" style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

export interface ThemeSwitcherProps extends HTMLAttributes<HTMLDivElement> {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  variant?: 'icon' | 'segmented';
}

/**
 * Theme switcher.
 *
 * - `icon`: compact trigger that opens a menu of every theme with swatches.
 * - `segmented`: inline radio group listing every theme.
 */
export function ThemeSwitcher({
  theme,
  onThemeChange,
  variant = 'segmented',
  className,
  ...props
}: ThemeSwitcherProps) {
  if (variant === 'icon') {
    const Icon = THEME_ICONS[theme] ?? Palette;

    return (
      <div className={className} {...props}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Theme: ${theme}. Choose theme`}>
              <Icon className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => onThemeChange('system')} className="gap-2">
              <Monitor className="h-4 w-4 text-foreground-muted" aria-hidden />
              <span className="flex-1">System</span>
              {theme === 'system' ? <Check className="h-4 w-4 text-primary" aria-hidden /> : null}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {THEME_DEFINITIONS.map((def) => (
              <DropdownMenuItem key={def.id} onSelect={() => onThemeChange(def.id)} className="gap-2">
                <ThemeSwatch definition={def} />
                <span className="flex-1">{def.label}</span>
                {theme === def.id ? <Check className="h-4 w-4 text-primary" aria-hidden /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  const options: { value: Theme; label: string }[] = [
    { value: 'system', label: 'System' },
    ...THEME_DEFINITIONS.map((def) => ({ value: def.id as Theme, label: def.label })),
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Theme selection"
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-lv-xl bg-background-subtle p-1',
        className,
      )}
      {...props}
    >
      {options.map(({ value, label }) => {
        const Icon = THEME_ICONS[value] ?? Palette;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            onClick={() => onThemeChange(value)}
            className={cn(
              'lv-focus-ring inline-flex items-center gap-2 rounded-lv px-3 py-1.5 text-body-sm font-medium transition-all duration-fast',
              theme === value
                ? 'bg-surface text-foreground shadow-lv'
                : 'text-foreground-muted hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface ThemePickerProps extends HTMLAttributes<HTMLDivElement> {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

/** Rich theme gallery: preview cards with swatches for settings surfaces. */
export function ThemePicker({ theme, onThemeChange, className, ...props }: ThemePickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Theme selection"
      className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}
      {...props}
    >
      {THEME_DEFINITIONS.map((def) => {
        const active = theme === def.id;
        const definition = getThemeDefinition(def.id);
        return (
          <button
            key={def.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onThemeChange(def.id)}
            className={cn(
              'lv-focus-ring group flex flex-col gap-3 rounded-lv-xl border p-4 text-left transition-all duration-fast',
              active
                ? 'border-primary bg-primary-subtle shadow-lv-md'
                : 'border-border bg-surface hover:border-border-strong hover:shadow-lv',
            )}
          >
            <span
              aria-hidden
              className="flex h-12 w-full overflow-hidden rounded-lv border border-border"
            >
              {definition.preview.map((color) => (
                <span key={color} className="h-full flex-1" style={{ backgroundColor: color }} />
              ))}
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className="text-body-sm font-semibold text-foreground">{def.label}</span>
              {active ? <Check className="h-4 w-4 text-primary" aria-hidden /> : null}
            </span>
            <span className="text-caption text-foreground-muted">{def.description}</span>
          </button>
        );
      })}
    </div>
  );
}
