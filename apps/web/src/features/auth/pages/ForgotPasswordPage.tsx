import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Text } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { forgotPassword } from '../api/auth-api';
import { AuthLayout } from '../components/AuthLayout';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    setIsLoading(true);
    try {
      await forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot password" subtitle="We'll send you a reset link">
      {sent ? (
        <div className="space-y-4 text-center">
          <Text size="body">
            If an account exists for <strong>{email}</strong>, you will receive a password reset link shortly.
          </Text>
          <Link to="/login">
            <Button variant="outline" className="w-full">
              Back to sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-lv border border-error/30 bg-error-subtle px-3 py-2 text-body-sm text-error">
              {error}
            </div>
          )}
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          <Button type="submit" className="w-full" isLoading={isLoading}>
            Send reset link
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
