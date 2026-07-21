import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { spacing } from '../tokens';

export interface SpacerProps extends HTMLAttributes<HTMLDivElement> {
  size?: keyof typeof spacing | number;
  axis?: 'horizontal' | 'vertical';
}

export function Spacer({ size = 4, axis = 'vertical', className, style, ...props }: SpacerProps) {
  const value = typeof size === 'number' ? `${size * 0.25}rem` : spacing[size];

  return (
    <div
      aria-hidden="true"
      className={cn('shrink-0', className)}
      style={{
        width: axis === 'horizontal' ? value : undefined,
        height: axis === 'vertical' ? value : undefined,
        ...style,
      }}
      {...props}
    />
  );
}

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: keyof typeof spacing | number;
  direction?: 'row' | 'column';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
}

const alignMap = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const;

const justifyMap = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
} as const;

const gapMap: Record<string, string> = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  5: 'gap-5',
  6: 'gap-6',
  8: 'gap-8',
  10: 'gap-10',
  12: 'gap-12',
  16: 'gap-16',
};

export function Stack({
  gap = 4,
  direction = 'column',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className,
  children,
  ...props
}: StackProps) {
  const gapClass = typeof gap === 'number' ? gapMap[gap] ?? `gap-[${spacing[gap as keyof typeof spacing]}]` : gapMap[gap] ?? `gap-[${spacing[gap]}]`;

  return (
    <div
      className={cn(
        'flex',
        direction === 'row' ? 'flex-row' : 'flex-col',
        alignMap[align],
        justifyMap[justify],
        wrap && 'flex-wrap',
        gapClass,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const containerSizes = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-7xl',
  full: 'max-w-full',
} as const;

export function Container({ size = 'xl', className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', containerSizes[size], className)}
      {...props}
    >
      {children}
    </div>
  );
}
