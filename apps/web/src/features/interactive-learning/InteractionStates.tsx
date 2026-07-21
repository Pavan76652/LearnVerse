import { EmptyState, Skeleton, Text, cn } from '@learnverse/ui';
import { useReducedMotion } from 'framer-motion';
import { Layers, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export interface InteractionEmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function InteractionEmptyState({
  title = 'No interactive activities yet',
  description = 'Add reusable interaction blocks to give learners something to explore, practice, or simulate.',
  action,
  className,
}: InteractionEmptyStateProps) {
  return (
    <EmptyState
      icon={<Layers className="h-7 w-7" aria-hidden />}
      title={title}
      description={description}
      action={action}
      className={cn('rounded-2xl border border-dashed border-border/70 bg-background-subtle/40 py-12', className)}
    />
  );
}

export interface InteractionLoadingStateProps {
  label?: string;
  className?: string;
}

export function InteractionLoadingState({
  label = 'Loading interactive activity…',
  className,
}: InteractionLoadingStateProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn(
        'overflow-hidden rounded-2xl border border-border/70 bg-surface/85 shadow-lv-sm',
        className,
      )}
    >
      <div className="border-b border-border/60 bg-background-subtle/45 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2">
          <Sparkles
            className={cn('h-4 w-4 text-primary', !reduceMotion && 'animate-pulse')}
            aria-hidden
          />
          <Text size="sm" className="font-semibold text-foreground-muted">
            {label}
          </Text>
        </div>
        <Skeleton variant="text" width="40%" className="mt-3" />
        <Skeleton variant="rectangular" height={8} className="mt-3 rounded-full" />
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        <Skeleton variant="rectangular" height={96} className="rounded-xl" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton variant="rectangular" height={72} className="rounded-xl" />
          <Skeleton variant="rectangular" height={72} className="rounded-xl" />
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export interface InteractionInvalidStateProps {
  title?: string;
  description?: string;
  className?: string;
}

export function InteractionInvalidState({
  title = 'Activity data is incomplete',
  description = 'This interaction could not be validated. Check the block payload in the lesson builder and try again.',
  className,
}: InteractionInvalidStateProps) {
  return (
    <EmptyState
      icon={<Sparkles className="h-7 w-7" aria-hidden />}
      title={title}
      description={description}
      className={cn('rounded-2xl border border-dashed border-warning/40 bg-warning/5 py-10', className)}
    />
  );
}

export interface ActivityConfigEmptyProps {
  message: string;
  className?: string;
}

/** Compact empty message used inside InteractionShell when activity data is missing. */
export function ActivityConfigEmpty({ message, className }: ActivityConfigEmptyProps) {
  return (
    <Text
      size="sm"
      role="status"
      className={cn(
        'rounded-xl border border-dashed border-border p-4 text-center leading-relaxed text-foreground-muted',
        className,
      )}
    >
      {message}
    </Text>
  );
}
