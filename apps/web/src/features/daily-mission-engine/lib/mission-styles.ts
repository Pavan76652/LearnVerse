import type { LucideIcon } from 'lucide-react';
import { BookOpen, Brain, Code2, NotebookPen, Zap } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  book: BookOpen,
  brain: Brain,
  'code-2': Code2,
  code: Code2,
  'notebook-pen': NotebookPen,
  notes: NotebookPen,
  zap: Zap,
};

export function getMissionIcon(icon: string | undefined | null): LucideIcon {
  if (!icon) return Zap;
  return ICON_MAP[icon.toLowerCase()] ?? Zap;
}

export function resolveMissionTone(accent: string | null | undefined): string {
  switch ((accent ?? '').toLowerCase()) {
    case 'sky':
      return 'bg-sky-500/15 text-sky-500';
    case 'violet':
      return 'bg-violet-500/15 text-violet-500';
    case 'emerald':
      return 'bg-emerald-500/15 text-emerald-500';
    case 'amber':
      return 'bg-amber-500/15 text-amber-500';
    case 'orange':
      return 'bg-orange-500/15 text-orange-500';
    default:
      return 'bg-primary/15 text-primary';
  }
}

export function resolveMissionBar(accent: string | null | undefined, done: boolean): string {
  if (done) return 'bg-emerald-500';
  switch ((accent ?? '').toLowerCase()) {
    case 'sky':
      return 'bg-sky-500';
    case 'violet':
      return 'bg-violet-500';
    case 'emerald':
      return 'bg-emerald-500';
    case 'amber':
      return 'bg-amber-500';
    case 'orange':
      return 'bg-orange-500';
    default:
      return 'bg-primary';
  }
}
