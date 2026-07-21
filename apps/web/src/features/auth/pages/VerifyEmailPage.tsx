import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Text } from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { verifyEmail } from '../api/auth-api';
import { AuthLayout } from '../components/AuthLayout';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link');
      return;
    }
    verifyEmail({ token })
      .then(() => {
        setStatus('success');
        setMessage('Your email has been verified successfully.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(getApiErrorMessage(err));
      });
  }, [token]);

  return (
    <AuthLayout title="Email verification">
      <div className="space-y-4 text-center">
        {status === 'loading' && <Text size="body">Verifying your email…</Text>}
        {status !== 'loading' && <Text size="body">{message}</Text>}
        {status === 'success' && (
          <Link to="/login">
            <Button className="w-full">Continue to sign in</Button>
          </Link>
        )}
        {status === 'error' && (
          <Link to="/login">
            <Button variant="outline" className="w-full">
              Back to sign in
            </Button>
          </Link>
        )}
      </div>
    </AuthLayout>
  );
}
