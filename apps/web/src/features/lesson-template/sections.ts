import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Eye,
  Gift,
  Lightbulb,
  ListChecks,
  MousePointerClick,
  ScrollText,
  Sparkles,
  Swords,
  Target,
  TerminalSquare,
} from 'lucide-react';

/**
 * Canonical Master Lesson section slots in teaching order.
 * Courses fill any subset — nav, scroll spy, and numbering adapt.
 */
export type LessonSectionId =
  | 'objectives'
  | 'story'
  | 'concept'
  | 'visual'
  | 'demo'
  | 'playground'
  | 'practice'
  | 'quiz'
  | 'summary'
  | 'completion';

/** Nav entries include the hero as "Overview". */
export type LessonNavId = 'hero' | LessonSectionId;

export interface LessonSectionMeta {
  label: string;
  icon: LucideIcon;
  accent: string;
  tint: string;
}

export const SECTION_META: Record<LessonNavId, LessonSectionMeta> = {
  hero: { label: 'Overview', icon: Sparkles, accent: 'text-sky-600', tint: 'bg-sky-500/10' },
  objectives: { label: 'Objectives', icon: Target, accent: 'text-emerald-600', tint: 'bg-emerald-500/10' },
  story: { label: 'Story', icon: BookOpen, accent: 'text-sky-500', tint: 'bg-sky-500/10' },
  concept: { label: 'Concept', icon: Lightbulb, accent: 'text-amber-500', tint: 'bg-amber-500/10' },
  visual: {
    label: 'Visuals',
    icon: Eye,
    accent: 'text-cyan-600',
    tint: 'bg-cyan-500/10',
  },
  demo: {
    label: 'Demo',
    icon: MousePointerClick,
    accent: 'text-indigo-500',
    tint: 'bg-indigo-500/10',
  },
  playground: {
    label: 'Playground',
    icon: TerminalSquare,
    accent: 'text-emerald-500',
    tint: 'bg-emerald-500/10',
  },
  practice: {
    label: 'Practice',
    icon: Swords,
    accent: 'text-rose-500',
    tint: 'bg-rose-500/10',
  },
  quiz: { label: 'Quiz', icon: ListChecks, accent: 'text-orange-500', tint: 'bg-orange-500/10' },
  summary: { label: 'Summary', icon: ScrollText, accent: 'text-teal-500', tint: 'bg-teal-500/10' },
  completion: { label: 'Complete', icon: Gift, accent: 'text-amber-500', tint: 'bg-amber-500/10' },
};

/** Default teaching order — sections render in this sequence. */
export const SECTION_ORDER: readonly LessonSectionId[] = [
  'objectives',
  'story',
  'concept',
  'visual',
  'demo',
  'playground',
  'practice',
  'quiz',
  'summary',
  'completion',
];

export interface LessonTemplateSection {
  id: LessonSectionId;
  /** Course-provided content. The template never assumes a subject. */
  content: ReactNode;
  label?: string;
  description?: string;
  bare?: boolean;
}

export function sectionDomId(id: LessonNavId) {
  return `lesson-section-${id}`;
}

export function scrollToLessonSection(id: LessonNavId, smooth: boolean) {
  globalThis.document
    ?.getElementById(sectionDomId(id))
    ?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}
