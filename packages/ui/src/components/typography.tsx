import { type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

type TypographyProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLElement>;

export function Display({
  as: Component = 'h1',
  size = 'lg',
  className,
  children,
  ...props
}: TypographyProps<'h1'> & { size?: 'lg' | 'md' }) {
  const styles =
    size === 'lg'
      ? 'font-sans text-display-lg text-foreground tracking-tight'
      : 'font-sans text-display-md text-foreground tracking-tight';
  return (
    <Component className={cn(styles, className)} {...props}>
      {children}
    </Component>
  );
}

export function Heading({
  as,
  level = 2,
  className,
  children,
  ...props
}: TypographyProps<'h1' | 'h2' | 'h3' | 'h4'> & { level?: 1 | 2 | 3 | 4 }) {
  const Component = as ?? (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4');
  const resolvedLevel = as
    ? (Number(String(as).replace('h', '')) as 1 | 2 | 3 | 4) || level
    : level;
  const styles = {
    1: 'font-sans text-h1 text-foreground tracking-tight',
    2: 'font-sans text-h2 text-foreground',
    3: 'font-sans text-h3 text-foreground',
    4: 'font-sans text-h4 text-foreground',
  } as const;
  return (
    <Component className={cn(styles[resolvedLevel], className)} {...props}>
      {children}
    </Component>
  );
}

export function Text({
  as: Component = 'p',
  size = 'body',
  className,
  children,
  ...props
}: TypographyProps<'p' | 'span' | 'div'> & {
  size?: 'lg' | 'body' | 'sm' | 'caption' | 'label';
}) {
  const styles = {
    lg: 'font-sans text-body-lg text-foreground-secondary',
    body: 'font-sans text-body text-foreground-secondary',
    sm: 'font-sans text-body-sm text-foreground-muted',
    caption: 'font-sans text-caption text-foreground-muted',
    label: 'font-sans text-label text-foreground',
  } as const;
  return (
    <Component className={cn(styles[size], className)} {...props}>
      {children}
    </Component>
  );
}

export function CodeText({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <code
      className={cn(
        'rounded-md bg-code-bg px-1.5 py-0.5 font-mono text-body-sm text-code-fg',
        className,
      )}
      {...props}
    >
      {children}
    </code>
  );
}

/** Long-form text container using the shared `.prose-lv` reading system. */
export function Prose({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('prose-lv max-w-none', className)} {...props}>
      {children}
    </div>
  );
}
