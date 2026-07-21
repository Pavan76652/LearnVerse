import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '../lib/cn.js';
import {
  motion,
  useEntrance,
  useReducedMotion,
  DURATION,
  EASE_OUT_EXPO,
  type MotionDivProps,
} from './motion-utils.js';

export interface QuizOption {
  id: string;
  label: ReactNode;
}

export interface QuizCardProps extends Omit<MotionDivProps, 'onSelect'> {
  question: ReactNode;
  options: QuizOption[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** When set, reveals correct/incorrect styling. */
  correctId?: string;
  revealed?: boolean;
  /** Shown below the options once revealed. */
  explanation?: ReactNode;
  /** e.g. "Question 2 of 5". */
  meta?: ReactNode;
  animated?: boolean;
}

/** Multiple-choice question card (controlled): accessible radio group. */
export function QuizCard({
  question,
  options,
  selectedId = null,
  onSelect,
  correctId,
  revealed = false,
  explanation,
  meta,
  animated = true,
  className,
  ...props
}: QuizCardProps) {
  const entrance = useEntrance(animated);
  const reduce = useReducedMotion();

  return (
    <motion.div
      {...entrance}
      className={cn('rounded-lv-xl border border-border bg-surface p-5 shadow-lv sm:p-6', className)}
      {...props}
    >
      {meta ? <p className="mb-2 text-caption font-semibold uppercase tracking-wider text-foreground-muted">{meta}</p> : null}
      <p className="text-body font-semibold text-foreground">{question}</p>
      <div role="radiogroup" aria-label="Answer options" className="mt-4 space-y-2">
        {options.map((option) => {
          const selected = option.id === selectedId;
          const isCorrect = revealed && option.id === correctId;
          const isWrong = revealed && selected && option.id !== correctId;
          return (
            <motion.button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={revealed}
              onClick={() => onSelect?.(option.id)}
              whileTap={reduce || revealed ? undefined : { scale: 0.99 }}
              transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
              className={cn(
                'lv-focus-ring flex w-full items-center gap-3 rounded-lv border p-3 text-left text-body-sm transition-colors duration-fast',
                isCorrect
                  ? 'border-success bg-success-subtle text-foreground'
                  : isWrong
                    ? 'border-error bg-error-subtle text-foreground'
                    : selected
                      ? 'border-primary bg-primary-subtle text-foreground'
                      : 'border-border bg-background-subtle/50 text-foreground-secondary hover:border-border-strong hover:bg-background-subtle',
                revealed && 'cursor-default',
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                  isCorrect
                    ? 'border-success bg-success text-success-foreground'
                    : isWrong
                      ? 'border-error bg-error text-error-foreground'
                      : selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border-strong',
                )}
                aria-hidden
              >
                {isCorrect ? <Check className="h-3 w-3" /> : isWrong ? <X className="h-3 w-3" /> : selected ? <span className="h-2 w-2 rounded-full bg-current" /> : null}
              </span>
              <span className="min-w-0 flex-1">{option.label}</span>
            </motion.button>
          );
        })}
      </div>
      {revealed && explanation ? (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.normal, ease: EASE_OUT_EXPO }}
          className="mt-4 rounded-lv bg-background-subtle p-3 text-body-sm text-foreground-secondary"
        >
          {explanation}
        </motion.div>
      ) : null}
    </motion.div>
  );
}
