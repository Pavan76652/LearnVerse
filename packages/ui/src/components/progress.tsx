import * as ProgressPrimitive from '@radix-ui/react-progress';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../lib/cn';

export interface ProgressBarProps extends ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  label?: string;
  showValue?: boolean;
  variant?: 'primary' | 'success' | 'warning' | 'error';
}

const fillColors = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
} as const;

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  ({ className, value = 0, label, showValue = false, variant = 'primary', ...props }, ref) => (
    <div className="w-full space-y-1.5">
      {(label ?? showValue) && (
        <div className="flex items-center justify-between text-caption text-foreground-muted">
          {label && <span>{label}</span>}
          {showValue && <span aria-hidden="true">{value}%</span>}
        </div>
      )}
      <ProgressPrimitive.Root
        ref={ref}
        className={cn(
          'relative h-2 w-full overflow-hidden rounded-full bg-background-subtle',
          className,
        )}
        value={value}
        aria-label={label ?? 'Progress'}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            'h-full rounded-full transition-all duration-slow ease-default',
            fillColors[variant],
          )}
          style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  ),
);

ProgressBar.displayName = 'ProgressBar';
