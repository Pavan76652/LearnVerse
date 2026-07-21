import { lazy, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { LEARNER_ROLES } from '@learnverse/types';
import {
  AdminRoute,
  ProtectedRoute,
} from '../../features/auth/components/ProtectedRoute';
import { RootLayout } from './RootLayout';

const AppShell = lazy(() =>
  import('../../features/app-shell/AppShell').then((module) => ({ default: module.AppShell })),
);
const AdaptiveShell = lazy(() =>
  import('../../features/app-shell/AdaptiveShell').then((module) => ({ default: module.AdaptiveShell })),
);
const AdminShell = lazy(() =>
  import('../../features/admin-panel').then((module) => ({ default: module.AdminShell })),
);
const AdminUsersPage = lazy(() =>
  import('../../features/admin-users').then((module) => ({ default: module.AdminUsersPage })),
);
const AdminSettingsPage = lazy(() =>
  import('../../features/admin-settings').then((module) => ({ default: module.AdminSettingsPage })),
);
const AdminMediaPage = lazy(() =>
  import('../../features/admin-media').then((module) => ({ default: module.AdminMediaPage })),
);
const AdminStudentIntelligencePage = lazy(() =>
  import('../../features/student-intelligence').then((module) => ({
    default: module.AdminStudentIntelligencePage,
  })),
);
const AdminAnnouncementsPage = lazy(() =>
  import('../../features/admin-announcements').then((module) => ({
    default: module.AdminAnnouncementsPage,
  })),
);

const LoginPage = lazy(() => import('../../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const StudentDashboardPage = lazy(() =>
  import('../../features/learning-progress/pages/StudentDashboardPage').then((m) => ({
    default: m.StudentDashboardPage,
  })),
);
const AdminAnalyticsPage = lazy(() =>
  import('../../features/learning-progress/pages/AdminAnalyticsPage').then((m) => ({
    default: m.AdminAnalyticsPage,
  })),
);
const RegisterPage = lazy(() => import('../../features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() =>
  import('../../features/auth/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('../../features/auth/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const VerifyEmailPage = lazy(() =>
  import('../../features/auth/pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })),
);
const OAuthCallbackPage = lazy(() =>
  import('../../features/auth/pages/OAuthCallbackPage').then((m) => ({ default: m.OAuthCallbackPage })),
);
const ProfilePage = lazy(() => import('../../features/profile/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const CoursesPage = lazy(() =>
  import('../../features/course-engine/pages/CoursesPage').then((m) => ({ default: m.CoursesPage })),
);
const CourseDetailPage = lazy(() =>
  import('../../features/course-engine/pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })),
);
const LessonWorkspacePage = lazy(() =>
  import('../../features/course-engine/pages/LessonWorkspacePage').then((m) => ({ default: m.LessonWorkspacePage })),
);
const CmsCoursesPage = lazy(() =>
  import('../../features/admin-cms/pages/CmsCoursesPage').then((m) => ({ default: m.CmsCoursesPage })),
);
const CmsCourseEditorPage = lazy(() =>
  import('../../features/admin-cms/pages/CmsCourseEditorPage').then((m) => ({ default: m.CmsCourseEditorPage })),
);
const CmsLessonBuilderPage = lazy(() =>
  import('../../features/admin-cms/pages/CmsLessonBuilderPage').then((m) => ({ default: m.CmsLessonBuilderPage })),
);
const AdminLessonsPage = lazy(() =>
  import('../../features/admin-cms/pages/AdminLessonsPage').then((m) => ({ default: m.AdminLessonsPage })),
);
const VisualizationDemoPage = lazy(() =>
  import('../../features/visualization-demo/pages/VisualizationDemoPage').then((m) => ({
    default: m.VisualizationDemoPage,
  })),
);
const PlaygroundPage = lazy(() =>
  import('../../features/playground/pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
);
const PythonPlaygroundPage = lazy(() =>
  import('../../features/python-playground/pages/PythonPlaygroundPage').then((m) => ({
    default: m.PythonPlaygroundPage,
  })),
);
const PlaygroundSharePage = lazy(() =>
  import('../../features/playground/pages/PlaygroundSharePage').then((m) => ({
    default: m.PlaygroundSharePage,
  })),
);
const RevisionHubPage = lazy(() =>
  import('../../features/notes-revision/pages/RevisionHubPage').then((m) => ({
    default: m.RevisionHubPage,
  })),
);
const HomePage = lazy(() => import('../../features/demo/pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() =>
  import('../../features/marketing/pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const CategoriesPage = lazy(() =>
  import('../../features/catalog/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const CatalogLessonPage = lazy(() =>
  import('../../features/catalog/pages/CatalogLessonPage').then((m) => ({ default: m.CatalogLessonPage })),
);
const CatalogModulePage = lazy(() =>
  import('../../features/catalog/pages/CatalogModulePage').then((m) => ({ default: m.CatalogModulePage })),
);
const MyLearningPage = lazy(() =>
  import('../../features/learning-hub/pages/MyLearningPage').then((m) => ({ default: m.MyLearningPage })),
);
const AchievementsPage = lazy(() =>
  import('../../features/learning-hub/pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })),
);
const CertificatesPage = lazy(() =>
  import('../../features/learning-hub/pages/CertificatesPage').then((m) => ({ default: m.CertificatesPage })),
);
const BookmarksPage = lazy(() =>
  import('../../features/learning-hub/pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage })),
);
const NotesPage = lazy(() =>
  import('../../features/learning-hub/pages/NotesPage').then((m) => ({ default: m.NotesPage })),
);
const LeaderboardPage = lazy(() =>
  import('../../features/learning-hub/pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })),
);
const ProjectsPage = lazy(() =>
  import('../../features/learning-hub/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const SettingsPage = lazy(() =>
  import('../../features/learning-hub/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const PythonLearningHubPage = lazy(() =>
  import('../../features/learning-hub/pages/PythonLearningHubPage').then((m) => ({
    default: m.PythonLearningHubPage,
  })),
);
const LessonTemplatePreviewPage = lazy(() =>
  import('../../features/lesson-template/pages/LessonTemplatePreviewPage').then((m) => ({
    default: m.LessonTemplatePreviewPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('../../features/marketing/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function protectedLearner(element: ReactNode) {
  return (
    <ProtectedRoute allowedRoles={LEARNER_ROLES}>
      <AppShell>{element}</AppShell>
    </ProtectedRoute>
  );
}

function protectedAdmin(element: ReactNode) {
  return <AdminRoute><AdminShell>{element}</AdminShell></AdminRoute>;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <AdaptiveShell />,
        children: [
          { path: 'about', element: <AboutPage /> },
          { path: 'categories', element: <CategoriesPage /> },
          { path: 'courses', element: <CoursesPage /> },
          { path: 'courses/:slug', element: <CourseDetailPage /> },
          { path: 'courses/:slug/modules/:moduleSlug', element: <CatalogModulePage /> },
          { path: 'courses/:slug/learn/:moduleSlug/:lessonSlug', element: <CatalogLessonPage /> },
        ],
      },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      { path: 'auth/callback', element: <OAuthCallbackPage /> },
      { path: 'playground/share/:slug', element: <PlaygroundSharePage /> },

      { path: 'dashboard', element: protectedLearner(<StudentDashboardPage />) },
      { path: 'profile', element: protectedLearner(<ProfilePage />) },
      { path: 'my-learning', element: protectedLearner(<MyLearningPage />) },
      // V1 beta: keep architecture; hide unfinished learner surfaces from direct URLs.
      { path: 'calendar', element: <Navigate to="/dashboard" replace /> },
      { path: 'skill-tree', element: <Navigate to="/dashboard" replace /> },
      { path: 'achievements', element: protectedLearner(<AchievementsPage />) },
      { path: 'certificates', element: protectedLearner(<CertificatesPage />) },
      { path: 'bookmarks', element: protectedLearner(<BookmarksPage />) },
      { path: 'notes', element: protectedLearner(<NotesPage />) },
      { path: 'leaderboard', element: protectedLearner(<LeaderboardPage />) },
      { path: 'ai-tutor', element: <Navigate to="/dashboard" replace /> },
      { path: 'projects', element: protectedLearner(<ProjectsPage />) },
      { path: 'settings', element: protectedLearner(<SettingsPage />) },
      { path: 'learn/python', element: protectedLearner(<PythonLearningHubPage />) },
      { path: 'learn/revision', element: protectedLearner(<RevisionHubPage />) },
      { path: 'learn/recommendations', element: <Navigate to="/dashboard" replace /> },
      { path: 'learn/ai-dashboard', element: <Navigate to="/dashboard" replace /> },
      { path: 'learn/lessons/:lessonId', element: protectedLearner(<LessonWorkspacePage />) },
      { path: 'playground', element: protectedLearner(<PlaygroundPage />) },
      { path: 'playground/python', element: protectedLearner(<PythonPlaygroundPage />) },
      { path: 'coding-playground', element: <Navigate to="/playground/python" replace /> },
      ...(import.meta.env.DEV
        ? [
            { path: 'visualizations', element: protectedLearner(<VisualizationDemoPage />) },
            {
              path: 'lesson-template-preview',
              element: protectedLearner(<LessonTemplatePreviewPage />),
            },
          ]
        : [
            { path: 'visualizations', element: <Navigate to="/dashboard" replace /> },
            { path: 'lesson-template-preview', element: <Navigate to="/dashboard" replace /> },
          ]),

      { path: 'admin', element: protectedAdmin(<Navigate to="/admin/dashboard" replace />) },
      { path: 'admin/analytics', element: protectedAdmin(<AdminAnalyticsPage />) },
      { path: 'admin/dashboard', element: protectedAdmin(<AdminAnalyticsPage />) },
      { path: 'admin/users', element: protectedAdmin(<AdminUsersPage />) },
      { path: 'admin/students', element: protectedAdmin(<AdminStudentIntelligencePage />) },
      { path: 'admin/announcements', element: protectedAdmin(<AdminAnnouncementsPage />) },
      { path: 'admin/lessons', element: protectedAdmin(<AdminLessonsPage />) },
      { path: 'admin/media', element: protectedAdmin(<AdminMediaPage />) },
      {
        path: 'admin/settings',
        element: protectedAdmin(<AdminSettingsPage />),
      },
      { path: 'admin/courses', element: protectedAdmin(<CmsCoursesPage />) },
      {
        path: 'admin/course-builder',
        element: protectedAdmin(<Navigate to="/admin/courses" replace />),
      },
      { path: 'admin/courses/:courseId', element: protectedAdmin(<CmsCourseEditorPage />) },
      {
        path: 'admin/courses/:courseId/lessons/:lessonId/builder',
        element: protectedAdmin(<CmsLessonBuilderPage />),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
