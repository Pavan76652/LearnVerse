import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'lv-focus-ring inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-[0.98]',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground shadow-lv hover:bg-primary-hover',
        secondary:
          'bg-secondary text-secondary-foreground shadow-lv hover:bg-secondary-hover',
        outline:
          'border border-border bg-surface text-foreground hover:bg-background-subtle',
        ghost: 'text-foreground hover:bg-background-subtle',
        danger: 'bg-error text-error-foreground shadow-lv hover:opacity-90',
        link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'h-8 px-3 text-body-sm rounded-lv',
        md: 'h-10 px-4 text-body-sm rounded-lv',
        lg: 'h-12 px-6 text-body rounded-lv-xl',
        icon: 'h-10 w-10 rounded-lv',
        'icon-sm': 'h-9 w-9 min-h-9 min-w-9 rounded-lv',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-caption font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary-subtle text-primary',
        secondary: 'bg-secondary-subtle text-secondary',
        success: 'bg-success-subtle text-success',
        warning: 'bg-warning-subtle text-warning',
        error: 'bg-error-subtle text-error',
        outline: 'border border-border text-foreground-secondary',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;
