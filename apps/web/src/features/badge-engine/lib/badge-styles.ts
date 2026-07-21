import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Brain,
  Code2,
  Flame,
  Lock,
  Medal,
  Terminal,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  book: BookOpen,
  brain: Brain,
  'code-2': Code2,
  code: Code2,
  flame: Flame,
  terminal: Terminal,
  zap: Zap,
  medal: Medal,
  badge: Medal,
  lock: Lock,
};

export function getBadgeIcon(icon: string | undefined | null): LucideIcon {
  if (!icon) return Medal;
  return ICON_MAP[icon.toLowerCase()] ?? Medal;
}

export type BadgeAccent =
  | 'amber'
  | 'violet'
  | 'sky'
  | 'orange'
  | 'rose'
  | 'emerald'
  | 'cyan'
  | 'gold'
  | 'silver'
  | 'bronze'
  | 'platinum'
  | 'diamond';

export interface BadgeAccentStyle {
  border: string;
  glow: string;
  medallion: string;
  ring: string;
  text: string;
  bar: string;
}

const ACCENT_STYLES: Record<string, BadgeAccentStyle> = {
  amber: {
    border: 'border-amber-400/45',
    glow: 'bg-amber-400/30',
    medallion: 'from-amber-300 via-amber-500 to-amber-700',
    ring: 'ring-amber-400/40',
    text: 'text-amber-600 dark:text-amber-400',
    bar: 'from-amber-400 to-amber-600',
  },
  violet: {
    border: 'border-violet-400/45',
    glow: 'bg-violet-400/30',
    medallion: 'from-violet-300 via-violet-500 to-fuchsia-700',
    ring: 'ring-violet-400/40',
    text: 'text-violet-600 dark:text-violet-400',
    bar: 'from-violet-400 to-fuchsia-500',
  },
  sky: {
    border: 'border-sky-400/45',
    glow: 'bg-sky-400/30',
    medallion: 'from-sky-300 via-sky-500 to-blue-700',
    ring: 'ring-sky-400/40',
    text: 'text-sky-600 dark:text-sky-400',
    bar: 'from-sky-400 to-blue-500',
  },
  orange: {
    border: 'border-orange-400/45',
    glow: 'bg-orange-400/30',
    medallion: 'from-orange-300 via-orange-500 to-red-600',
    ring: 'ring-orange-400/40',
    text: 'text-orange-600 dark:text-orange-400',
    bar: 'from-orange-400 to-red-500',
  },
  rose: {
    border: 'border-rose-400/45',
    glow: 'bg-rose-400/30',
    medallion: 'from-rose-300 via-rose-500 to-pink-700',
    ring: 'ring-rose-400/40',
    text: 'text-rose-600 dark:text-rose-400',
    bar: 'from-rose-400 to-pink-500',
  },
  emerald: {
    border: 'border-emerald-400/45',
    glow: 'bg-emerald-400/30',
    medallion: 'from-emerald-300 via-emerald-500 to-teal-700',
    ring: 'ring-emerald-400/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    bar: 'from-emerald-400 to-teal-500',
  },
  cyan: {
    border: 'border-cyan-400/45',
    glow: 'bg-cyan-400/30',
    medallion: 'from-cyan-300 via-cyan-500 to-teal-700',
    ring: 'ring-cyan-400/40',
    text: 'text-cyan-600 dark:text-cyan-400',
    bar: 'from-cyan-400 to-teal-500',
  },
  bronze: {
    border: 'border-orange-600/40',
    glow: 'bg-orange-500/25',
    medallion: 'from-orange-300 via-orange-500 to-orange-800',
    ring: 'ring-orange-500/35',
    text: 'text-orange-600 dark:text-orange-400',
    bar: 'from-orange-400 to-orange-700',
  },
  silver: {
    border: 'border-slate-400/45',
    glow: 'bg-slate-400/25',
    medallion: 'from-slate-200 via-slate-400 to-slate-600',
    ring: 'ring-slate-400/40',
    text: 'text-slate-500 dark:text-slate-300',
    bar: 'from-slate-300 to-slate-500',
  },
  gold: {
    border: 'border-amber-400/50',
    glow: 'bg-amber-400/30',
    medallion: 'from-amber-200 via-amber-400 to-amber-700',
    ring: 'ring-amber-400/45',
    text: 'text-amber-600 dark:text-amber-400',
    bar: 'from-amber-400 to-amber-600',
  },
  platinum: {
    border: 'border-cyan-400/45',
    glow: 'bg-cyan-400/25',
    medallion: 'from-cyan-200 via-sky-400 to-slate-500',
    ring: 'ring-cyan-400/40',
    text: 'text-cyan-600 dark:text-cyan-300',
    bar: 'from-cyan-300 to-sky-500',
  },
  diamond: {
    border: 'border-violet-400/50',
    glow: 'bg-violet-400/30',
    medallion: 'from-violet-200 via-fuchsia-400 to-indigo-700',
    ring: 'ring-violet-400/45',
    text: 'text-violet-600 dark:text-violet-300',
    bar: 'from-violet-400 to-fuchsia-500',
  },
};

const FALLBACK = ACCENT_STYLES.gold!;

export function resolveBadgeAccentStyle(
  accent: string | null | undefined,
  tier: string,
): BadgeAccentStyle {
  const key = (accent || tier || 'gold').toLowerCase();
  return ACCENT_STYLES[key] ?? FALLBACK;
}
