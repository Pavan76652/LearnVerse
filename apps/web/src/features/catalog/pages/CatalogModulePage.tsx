import { Navigate, useParams } from 'react-router-dom';

/**
 * Legacy hardcoded catalog module URLs redirect to the API-backed course detail.
 */
export function CatalogModulePage() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/courses/${slug}` : '/courses'} replace />;
}
