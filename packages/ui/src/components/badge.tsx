import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { badgeVariants, type BadgeVariants } from '../lib/variants';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, BadgeVariants {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
