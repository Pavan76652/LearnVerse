import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, Text } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { resetPassword } from '../api/auth-api';
import { AuthLayout } from '../components/AuthLayout';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!token) {
      setError('Invalid reset link');
      return;
    }
    setIsLoading(true);
    try {
      await resetPassword({ token, password });
      setSuccess(true);
      setTimeout(() => void navigate('/login'), 2000);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password">
      {success ? (
        <div className="space-y-4 text-center">
          <Text size="body">Password reset successfully. Redirecting to sign in…</Text>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-lv border border-error/30 bg-error-subtle px-3 py-2 text-body-sm text-error">
              {error}
            </div>
          )}
          <Input
            label="New password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirm password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" className="w-full" isLoading={isLoading}>
            Reset password
          </Button>
          <Text size="sm" className="text-center">
            <Link to="/login" className="text-primary hover:underline">
              Back to sign in
            </Link>
          </Text>
        </form>
      )}
    </AuthLayout>
  );
}
