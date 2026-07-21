import { useEffect, useState } from 'react';
import { cn } from '../lib/cn.js';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface PlaybackControlsProps {
  step: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  onReset?: () => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  className?: string;
  extra?: ReactNode;
}

function ControlButton({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground',
        'hover:bg-background-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function PlaybackControls({
  step,
  totalSteps,
  onPrev,
  onNext,
  onReset,
  isPlaying,
  onTogglePlay,
  className,
  extra,
}: PlaybackControlsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} role="group" aria-label="Playback controls">
      {onTogglePlay ? (
        <ControlButton onClick={onTogglePlay} aria-pressed={isPlaying}>
          {isPlaying ? 'Pause' : 'Play'}
        </ControlButton>
      ) : null}
      <ControlButton onClick={onPrev} disabled={step <= 0} aria-label="Previous step">
        Prev
      </ControlButton>
      <span className="text-xs text-foreground-muted" aria-live="polite">
        Step {step + 1} / {totalSteps}
      </span>
      <ControlButton onClick={onNext} disabled={step >= totalSteps - 1} aria-label="Next step">
        Next
      </ControlButton>
      {onReset ? (
        <ControlButton onClick={onReset} aria-label="Reset">
          Reset
        </ControlButton>
      ) : null}
      {extra}
    </div>
  );
}

export function usePlayback(totalSteps: number, autoPlayMs = 0) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying || autoPlayMs <= 0) return;
    if (step >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep((s) => s + 1), autoPlayMs);
    return () => window.clearTimeout(id);
  }, [autoPlayMs, isPlaying, step, totalSteps]);

  return {
    step: Math.min(step, Math.max(totalSteps - 1, 0)),
    isPlaying,
    onPrev: () => setStep((s) => Math.max(0, s - 1)),
    onNext: () => setStep((s) => Math.min(totalSteps - 1, s + 1)),
    onReset: () => {
      setStep(0);
      setIsPlaying(false);
    },
    onTogglePlay: () => setIsPlaying((p) => !p),
    setStep,
  };
}
