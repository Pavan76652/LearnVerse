/**
 * Intent-based route prefetching.
 *
 * Dynamic imports are only requested when a user hovers or focuses a nav
 * destination, keeping the initial bundle lean while making the next page
 * feel immediate. Vite deduplicates these with the router's lazy imports.
 */
const ROUTE_PREFETCHERS: Record<string, () => Promise<unknown>> = {
  '/': () => import('../../features/demo/pages/HomePage'),
  '/about': () => import('../../features/marketing/pages/AboutPage'),
  '/categories': () => import('../../features/catalog/pages/CategoriesPage'),
  '/login': () => import('../../features/auth/pages/LoginPage'),
  '/register': () => import('../../features/auth/pages/RegisterPage'),
  '/dashboard': () => import('../../features/learning-progress/pages/StudentDashboardPage'),
  '/courses': () => import('../../features/course-engine/pages/CoursesPage'),
  '/courses/python-complete': () => import('../../features/course-engine/pages/CourseDetailPage'),
  '/learn/python': () => import('../../features/learning-hub/pages/PythonLearningHubPage'),
  '/my-learning': () => import('../../features/learning-hub/pages/MyLearningPage'),
  '/calendar': () => import('../../features/learning-calendar/pages/LearningCalendarPage'),
  '/skill-tree': () => import('../../features/skill-tree-engine/pages/SkillTreePage'),
  '/learn/recommendations': () =>
    import('../../features/ai-recommendations/pages/RecommendationsHubPage'),
  '/learn/ai-dashboard': () =>
    import('../../features/ai-learning-dashboard/pages/AiLearningDashboardPage'),
  '/projects': () => import('../../features/learning-hub/pages/ProjectsPage'),
  '/playground/python': () => import('../../features/python-playground/pages/PythonPlaygroundPage'),
  '/ai-tutor': () => import('../../features/learning-hub/pages/AiTutorPage'),
  '/notes': () => import('../../features/learning-hub/pages/NotesPage'),
  '/bookmarks': () => import('../../features/learning-hub/pages/BookmarksPage'),
  '/learn/revision': () => import('../../features/notes-revision/pages/RevisionHubPage'),
  '/achievements': () => import('../../features/learning-hub/pages/AchievementsPage'),
  '/certificates': () => import('../../features/learning-hub/pages/CertificatesPage'),
  '/leaderboard': () => import('../../features/learning-hub/pages/LeaderboardPage'),
  '/profile': () => import('../../features/profile/pages/ProfilePage'),
  '/settings': () => import('../../features/learning-hub/pages/SettingsPage'),
  '/admin/analytics': () => import('../../features/learning-progress/pages/AdminAnalyticsPage'),
  '/admin/courses': () => import('../../features/admin-cms/pages/CmsCoursesPage'),
};

const requested = new Set<string>();

export function prefetchRoute(path: string): void {
  const prefetch = ROUTE_PREFETCHERS[path];
  if (!prefetch || requested.has(path)) return;
  requested.add(path);
  void prefetch().catch(() => requested.delete(path));
}
