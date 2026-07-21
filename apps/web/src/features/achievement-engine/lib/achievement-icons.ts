import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Brain,
  Crown,
  Flame,
  GraduationCap,
  Lock,
  Moon,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  book: BookOpen,
  star: Star,
  flame: Flame,
  'graduation-cap': GraduationCap,
  brain: Brain,
  zap: Zap,
  trophy: Trophy,
  moon: Moon,
  crown: Crown,
  lock: Lock,
  sparkles: Sparkles,
};

/** Resolve achievement icon key → Lucide component (falls back to trophy). */
export function getAchievementIcon(icon: string | undefined | null): LucideIcon {
  if (!icon) return Trophy;
  return ICON_MAP[icon.toLowerCase()] ?? Trophy;
}
