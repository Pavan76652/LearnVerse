/**
 * Semantic icon registry — one consistent library (lucide) mapped to
 * platform concepts, grouped by domain. Pages request icons by meaning
 * (`category.web`, `ai.tutor`, `achievement.streak`) so the artwork stays
 * uniform and swappable in one place.
 */
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Braces,
  Brain,
  Bug,
  Calculator,
  Cloud,
  Code2,
  Cpu,
  Crown,
  Database,
  FileCode2,
  Flame,
  FunctionSquare,
  Gamepad2,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  Lightbulb,
  ListTree,
  Medal,
  MessageSquareText,
  NotebookPen,
  Palette,
  PlayCircle,
  Puzzle,
  Repeat,
  Rocket,
  ScrollText,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Target,
  Terminal,
  TestTube2,
  Trophy,
  Variable,
  Wand2,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Course/topic category icons. */
export const CATEGORY_ICONS = {
  web: Globe,
  data: Database,
  ai: Brain,
  mobile: Smartphone,
  games: Gamepad2,
  security: Shield,
  cloud: Cloud,
  design: Palette,
  math: Calculator,
  analytics: BarChart3,
} as const satisfies Record<string, LucideIcon>;

/** Gamification/achievement icons. */
export const ACHIEVEMENT_ICONS = {
  trophy: Trophy,
  medal: Medal,
  award: Award,
  crown: Crown,
  star: Star,
  streak: Flame,
  xp: Zap,
  goal: Target,
  launch: Rocket,
} as const satisfies Record<string, LucideIcon>;

/** Course structure & learning icons. */
export const COURSE_ICONS = {
  course: GraduationCap,
  lesson: BookOpen,
  module: Layers,
  video: PlayCircle,
  notes: NotebookPen,
  quiz: Puzzle,
  project: Rocket,
  revision: Repeat,
  certificate: ScrollText,
  idea: Lightbulb,
} as const satisfies Record<string, LucideIcon>;

/** AI feature icons. */
export const AI_ICONS = {
  tutor: Bot,
  assistant: Sparkles,
  chat: MessageSquareText,
  brain: Brain,
  magic: Wand2,
} as const satisfies Record<string, LucideIcon>;

/** Programming concept icons. */
export const PROGRAMMING_ICONS = {
  code: Code2,
  terminal: Terminal,
  variable: Variable,
  function: FunctionSquare,
  object: Braces,
  list: ListTree,
  file: FileCode2,
  debug: Bug,
  test: TestTube2,
  branch: GitBranch,
  chip: Cpu,
} as const satisfies Record<string, LucideIcon>;

export const ICON_GROUPS = {
  category: CATEGORY_ICONS,
  achievement: ACHIEVEMENT_ICONS,
  course: COURSE_ICONS,
  ai: AI_ICONS,
  programming: PROGRAMMING_ICONS,
} as const;

export type IconGroup = keyof typeof ICON_GROUPS;

export type IconName = {
  [G in IconGroup]: `${G}.${Extract<keyof (typeof ICON_GROUPS)[G], string>}`;
}[IconGroup];

/** Resolve a semantic icon name like `"achievement.streak"`. */
export function resolveIcon(name: IconName): LucideIcon {
  const [group, key] = name.split('.') as [IconGroup, string];
  const icons: Record<string, LucideIcon> = ICON_GROUPS[group];
  const icon = icons[key];
  if (!icon) throw new Error(`Unknown icon: ${name}`);
  return icon;
}
