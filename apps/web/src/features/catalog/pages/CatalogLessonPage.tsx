import { Navigate, useParams } from 'react-router-dom';

/**
 * Legacy hardcoded catalog lesson URLs redirect to the API-backed course detail.
 * Fake offline lessons are not part of the public beta surface.
 */
export function CatalogLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/courses/${slug}` : '/courses'} replace />;
}
