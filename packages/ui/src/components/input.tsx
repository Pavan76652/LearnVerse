import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-label text-foreground">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body text-foreground',
            'caret-[var(--lv-fg)] placeholder:text-foreground-muted/55',
            'selection:bg-primary/25 selection:text-foreground',
            'transition-colors duration-fast hover:border-border-strong',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-error focus:shadow-[0_0_0_3px_rgb(239_68_68/0.25)]',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-caption text-foreground-muted">
            {hint}
          </p>
        )}
        {error && (
          <p id={`${inputId}-error`} className="text-caption text-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-label text-foreground">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'lv-focus-ring min-h-[100px] w-full resize-y rounded-lv border border-border bg-surface px-3 py-2 text-body text-foreground',
            'caret-[var(--lv-fg)] placeholder:text-foreground-muted/55',
            'selection:bg-primary/25 selection:text-foreground',
            'transition-colors duration-fast hover:border-border-strong',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-error',
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {error && (
          <p className="text-caption text-error" role="alert">
            {error}
          </p>
        )}
        {hint && !error && <p className="text-caption text-foreground-muted">{hint}</p>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
