import {
  Code2,
  Dumbbell,
  Home,
  LayoutDashboard,
  Trophy,
  User,
  BookOpen,
  GraduationCap,
  FolderKanban,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  /** Optional grouping for command palette / breadcrumbs. Sidebar renders flat. */
  group?: 'learn' | 'practice' | 'account';
}

/**
 * Student sidebar — learning-only destinations.
 * Admin links are rendered separately for admin roles in AppShell.
 */
export const LEARNER_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'learn' },
  { to: '/learn/python', label: 'Python', icon: Code2, group: 'learn' },
  { to: '/playground/python', label: 'Practice', icon: Dumbbell, group: 'practice' },
  { to: '/achievements', label: 'Achievements', icon: Trophy, group: 'account' },
  { to: '/profile', label: 'Profile', icon: User, group: 'account' },
];

export const PUBLIC_NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/about', label: 'About', icon: BookOpen },
  { to: '/courses', label: 'Courses', icon: GraduationCap },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
];
