import { forwardRef } from 'react';
import { cn } from '../lib/cn.js';
import { Button, type ButtonProps } from '../components/button.js';
import { motion, useReducedMotion, DURATION, EASE_OUT_EXPO } from './motion-utils.js';

export interface AnimatedButtonProps
  extends Omit<ButtonProps, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  /** Adds a colored glow shadow behind the button. */
  glow?: boolean;
  hoverScale?: number;
  tapScale?: number;
}

const MotionButton = motion.create(Button);

/** Button with hover-grow and tap-shrink micro-interactions. */
export const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ glow = false, hoverScale = 1.03, tapScale = 0.97, className, ...props }, ref) => {
    const reduce = useReducedMotion();
    return (
      <MotionButton
        ref={ref}
        whileHover={reduce ? undefined : { scale: hoverScale }}
        whileTap={reduce ? undefined : { scale: tapScale }}
        transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
        className={cn(glow && 'shadow-glow-primary', className)}
        {...props}
      />
    );
  },
);

AnimatedButton.displayName = 'AnimatedButton';
