import { AlertTriangle, RefreshCw } from 'lucide-react';
import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';
import { Heading, Text } from './typography';

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  variant?: 'error' | 'warning' | 'info';
}

const variantStyles = {
  error: {
    iconBg: 'bg-error-subtle text-error',
    border: 'border-error/20',
  },
  warning: {
    iconBg: 'bg-warning-subtle text-warning',
    border: 'border-warning/20',
  },
  info: {
    iconBg: 'bg-info-subtle text-info',
    border: 'border-info/20',
  },
} as const;

export function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  icon,
  onRetry,
  retryLabel = 'Try again',
  variant = 'error',
  className,
  children,
  ...props
}: ErrorStateProps) {
  const styles = variantStyles[variant];

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-lv-xl border px-6 py-16 text-center',
        styles.border,
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'mb-4 flex h-16 w-16 items-center justify-center rounded-full',
          styles.iconBg,
        )}
        aria-hidden="true"
      >
        {icon ?? <AlertTriangle className="h-8 w-8" />}
      </div>
      <Heading level={3} className="mb-2">
        {title}
      </Heading>
      <Text size="body" className="mb-6 max-w-md">
        {description}
      </Text>
      {children}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
