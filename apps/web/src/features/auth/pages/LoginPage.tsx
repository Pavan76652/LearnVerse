import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Check } from 'lucide-react';
import { Button, Input } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { getGitHubOAuthUrl, getGoogleOAuthUrl } from '../api/auth-api';
import { AuthSplitLayout, GitHubMark, GoogleMark } from '../components/AuthSplitLayout';
import { useAuth } from '../hooks/useAuth';

type FieldErrors = {
  email?: string;
  password?: string;
};

type FormPhase = 'idle' | 'loading' | 'success';

function oauthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  switch (code) {
    case 'oauth_failed':
      return 'Sign-in with the provider failed. Please try again or use email and password.';
    case 'oauth_state_invalid':
      return 'Sign-in session expired. Please try again.';
    default:
      return 'Sign-in failed. Please try again.';
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateFields(email: string, password: string): FieldErrors {
  const next: FieldErrors = {};
  const trimmed = email.trim();
  if (!trimmed) next.email = 'Email is required';
  else if (!isValidEmail(trimmed)) next.email = 'Enter a valid email address';
  if (!password) next.password = 'Password is required';
  return next;
}

export function LoginPage() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, isLoading } = useAuth();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submitLockRef = useRef(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isShaking, setIsShaking] = useState(false);
  const [phase, setPhase] = useState<FormPhase>('idle');

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
  const busy = phase === 'loading' || phase === 'success' || isLoading;

  useEffect(() => {
    const oauthError = oauthErrorMessage(searchParams.get('error'));
    if (!oauthError) return;
    setError(oauthError);
    const next = new URLSearchParams(searchParams);
    next.delete('error');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const focusFirstInvalid = (errors: FieldErrors) => {
    requestAnimationFrame(() => {
      if (errors.email) emailRef.current?.focus();
      else if (errors.password) passwordRef.current?.focus();
    });
  };

  const shakeForm = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || submitLockRef.current) return;

    const nextErrors = validateFields(email, password);
    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      setError('');
      shakeForm();
      focusFirstInvalid(nextErrors);
      return;
    }

    setFieldErrors({});
    setError('');
    submitLockRef.current = true;
    setPhase('loading');

    try {
      await login({ email: email.trim(), password });
      setPhase('success');
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      void navigate(from, { replace: true });
    } catch (err) {
      setPhase('idle');
      const message = getApiErrorMessage(err);
      setError(message);

      const invalidCredentials =
        (axios.isAxiosError(err) && err.response?.status === 401) ||
        /invalid email or password/i.test(message);

      if (invalidCredentials) {
        const credentialErrors: FieldErrors = {
          email: 'Check your email',
          password: 'Check your password',
        };
        setFieldErrors(credentialErrors);
        shakeForm();
        focusFirstInvalid(credentialErrors);
      } else {
        setFieldErrors({});
        shakeForm();
      }
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <AuthSplitLayout
      title="Welcome back"
      subtitle="Sign in to continue your learning path."
      heroHeadline="Master Python with clarity."
      heroSupporting="Lessons, practice, and progress — designed to feel calm and intentional from the first click."
    >
      <div className="grid grid-cols-2 gap-3">
        <a
          href={getGoogleOAuthUrl()}
          aria-label="Continue with Google"
          aria-disabled={busy || undefined}
          tabIndex={busy ? -1 : undefined}
          className="lv-auth-btn-oauth lv-focus-ring inline-flex items-center justify-center gap-2.5 text-[13px] transition-colors"
          onClick={(event) => {
            if (busy) event.preventDefault();
          }}
        >
          <GoogleMark className="h-4 w-4" />
          Google
        </a>
        <a
          href={getGitHubOAuthUrl()}
          aria-label="Continue with GitHub"
          aria-disabled={busy || undefined}
          tabIndex={busy ? -1 : undefined}
          className="lv-auth-btn-oauth lv-focus-ring inline-flex items-center justify-center gap-2.5 text-[13px] transition-colors"
          onClick={(event) => {
            if (busy) event.preventDefault();
          }}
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

      <form
        onSubmit={handleSubmit}
        onAnimationEnd={(event) => {
          if (event.animationName === 'lv-auth-shake') {
            setIsShaking(false);
          }
        }}
        className={`lv-auth-login-form space-y-4${isShaking ? ' lv-auth-form-shake' : ''}${
          phase === 'success' ? ' lv-auth-form-success' : ''
        }`}
        noValidate
        aria-busy={busy}
      >
        <div
          role="alert"
          aria-live="polite"
          className={`lv-auth-alert overflow-hidden transition-all duration-300 ease-out${
            error
              ? ' mb-0 max-h-24 opacity-100'
              : ' pointer-events-none mb-0 max-h-0 opacity-0'
          }`}
        >
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
              {error}
            </div>
          ) : null}
        </div>

        <Input
          ref={emailRef}
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            if (error) setError('');
          }}
          disabled={busy}
          error={fieldErrors.email}
          className="lv-auth-input"
        />

        <div className="space-y-2">
          <Input
            ref={passwordRef}
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              if (error) setError('');
            }}
            disabled={busy}
            error={fieldErrors.password}
            className="lv-auth-input"
          />
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-[13px] font-medium text-[var(--auth-muted)] transition-colors hover:text-[var(--auth-label)]"
              tabIndex={busy ? -1 : undefined}
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          className={`lv-auth-btn-primary mt-2 w-full border-0 transition-all duration-300 hover:opacity-95${
            phase === 'success' ? ' lv-auth-btn-success' : ''
          }`}
          isLoading={phase === 'loading'}
          disabled={busy}
          aria-live="polite"
        >
          {phase === 'success' ? (
            <span className="inline-flex items-center gap-2">
              <Check className="h-4 w-4" aria-hidden="true" strokeWidth={2.5} />
              Signed in
            </span>
          ) : (
            'Sign in'
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-[14px] text-[var(--auth-muted)]">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-[var(--auth-label)] underline-offset-4 hover:underline"
        >
          Create account
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
