import type { ReactNode } from 'react';
import { Container, Display, Text } from '@learnverse/ui';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Container size="sm" className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Display size="md" className="mb-2 text-primary">
            Learnverse
          </Display>
          <h1 className="text-h2 font-semibold text-foreground">{title}</h1>
          {subtitle && (
            <Text size="body" className="mt-2">
              {subtitle}
            </Text>
          )}
        </div>
        <div className="rounded-lv-2xl border border-border bg-surface p-6 shadow-lv-lg sm:p-8">
          {children}
        </div>
      </Container>
    </div>
  );
}
