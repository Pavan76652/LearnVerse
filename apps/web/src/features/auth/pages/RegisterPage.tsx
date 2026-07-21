import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { getGitHubOAuthUrl, getGoogleOAuthUrl } from '../api/auth-api';
import { AuthSplitLayout, GitHubMark, GoogleMark } from '../components/AuthSplitLayout';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage() {
  useDocumentTitle('Create account');
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    try {
      await register({
        email,
        password,
        displayName,
        username: username || undefined,
      });
      void navigate('/profile', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <AuthSplitLayout
      title="Create your account"
      subtitle="Start learning with a calm, focused workspace."
      heroHeadline="Build skills that compound."
      heroSupporting="Join LearnVerse and learn Python the way product teams ship — iteratively, with feedback, and without the noise."
    >
      <div className="grid grid-cols-2 gap-3">
        <a
          href={getGoogleOAuthUrl()}
          aria-label="Sign up with Google"
          className="lv-auth-btn-oauth lv-focus-ring inline-flex items-center justify-center gap-2.5 text-[13px] transition-colors"
        >
          <GoogleMark className="h-4 w-4" />
          Google
        </a>
        <a
          href={getGitHubOAuthUrl()}
          aria-label="Sign up with GitHub"
          className="lv-auth-btn-oauth lv-focus-ring inline-flex items-center justify-center gap-2.5 text-[13px] transition-colors"
        >
          <GitHubMark className="h-4 w-4 text-[var(--auth-field-fg)]" />
          GitHub
        </a>
      </div>

      <div className="my-7 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--auth-field-border)]" />
        <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--auth-muted)]">or</span>
        <div className="h-px flex-1 bg-[var(--auth-field-border)]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
          >
            {error}
          </div>
        ) : null}

        <Input
          label="Display name"
          autoComplete="name"
          required
          placeholder="Your name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={isLoading}
          className="lv-auth-input"
        />
        <Input
          label="Username"
          autoComplete="username"
          hint="Optional"
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isLoading}
          className="lv-auth-input"
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          className="lv-auth-input"
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 8 characters"
          hint="Use uppercase, lowercase, and a number"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          className="lv-auth-input"
        />

        <Button
          type="submit"
          className="lv-auth-btn-primary mt-2 w-full border-0 hover:opacity-95"
          isLoading={isLoading}
        >
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-[14px] text-[var(--auth-muted)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[var(--auth-label)] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
