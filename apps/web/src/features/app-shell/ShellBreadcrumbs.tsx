import { useMemo } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { LEARNER_NAV } from './nav-config';

const SEGMENT_LABELS: Record<string, string> = {
  learn: 'Learn',
  lessons: 'Lessons',
  courses: 'Courses',
  playground: 'Playground',
  python: 'Python',
  'ai-tutor': 'AI Tutor',
  'my-learning': 'My Learning',
  recommendations: 'Recommendations',
  revision: 'Revision',
  achievements: 'Achievements',
  certificates: 'Certificates',
  leaderboard: 'Leaderboard',
  bookmarks: 'Bookmarks',
  notes: 'Notes',
  projects: 'Projects',
  profile: 'Profile',
  settings: 'Settings',
  dashboard: 'Dashboard',
  admin: 'Admin',
  analytics: 'Analytics',
  categories: 'Categories',
};

const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function humanize(segment: string): string {
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** Route-aware breadcrumbs: nav-config labels first, humanized segments after. */
export function ShellBreadcrumbs({ className }: { className?: string }) {
  const { pathname } = useLocation();

  const crumbs = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    const items: Array<{ label: string; to: string; isId: boolean }> = [];
    let path = '';
    for (const segment of segments) {
      path += `/${segment}`;
      const navMatch = LEARNER_NAV.find((item) => item.to === path);
      const isId = ID_PATTERN.test(segment);
      items.push({
        label: navMatch?.label ?? SEGMENT_LABELS[segment] ?? (isId ? 'Details' : humanize(segment)),
        to: path,
        isId,
      });
    }
    return items;
  }, [pathname]);

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex items-center gap-1.5 text-body-sm text-foreground-muted">
        <li className="flex items-center">
          <Link
            to="/dashboard"
            aria-label="Dashboard"
            className="lv-focus-ring rounded-md p-0.5 transition-colors duration-fast hover:text-foreground"
          >
            <Home className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </li>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={crumb.to} className="flex min-w-0 items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-foreground-disabled" aria-hidden />
              {isLast || crumb.isId ? (
                <span
                  className="max-w-[160px] truncate font-medium text-foreground"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.to}
                  className="lv-focus-ring max-w-[140px] truncate rounded-md transition-colors duration-fast hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
