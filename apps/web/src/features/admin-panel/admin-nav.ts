import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  FileText,
  Images,
  LayoutDashboard,
  Megaphone,
  Settings,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

/** Single source of truth for admin sidebar navigation. */
export const ADMIN_PANEL_NAV: AdminNavItem[] = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/students', label: 'Student Intelligence', icon: BrainCircuit },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/lessons', label: 'Lessons', icon: FileText },
  { to: '/admin/media', label: 'Media', icon: Images },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

/** Section label for the topbar, derived from the current pathname. */
export function adminSectionLabel(pathname: string): string {
  const match = ADMIN_PANEL_NAV.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  return match?.label ?? 'Admin';
}
