import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Heading, Text } from './typography';

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center px-6 py-16 text-center',
        className,
      )}
      {...props}
    >
      {icon && (
        <div
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-background-subtle text-foreground-muted"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <Heading level={3} className="mb-2">
        {title}
      </Heading>
      {description && (
        <Text size="body" className="mb-6 max-w-sm">
          {description}
        </Text>
      )}
      {action}
    </div>
  );
}
