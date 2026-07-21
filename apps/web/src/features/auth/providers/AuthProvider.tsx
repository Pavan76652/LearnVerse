import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth.store';

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return children;
}
