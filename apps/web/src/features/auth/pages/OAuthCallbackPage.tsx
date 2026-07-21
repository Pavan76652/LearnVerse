import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshSession } = useAuth();

  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      void navigate('/login?error=oauth_failed', { replace: true });
      return;
    }
    void refreshSession().then((ok) => {
      void navigate(ok ? '/profile' : '/login', { replace: true });
    });
  }, [navigate, refreshSession, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-body text-foreground-muted">Completing sign in…</p>
    </div>
  );
}
