import { Component, type ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface VisualErrorBoundaryProps {
  /** Human name of the visual, used in the error message. */
  label: string;
  children: ReactNode;
}

interface VisualErrorBoundaryState {
  failed: boolean;
}

/**
 * Keeps a broken visual from crashing the whole lesson: renders a
 * design-system error card with a retry button instead.
 */
export class VisualErrorBoundary extends Component<
  VisualErrorBoundaryProps,
  VisualErrorBoundaryState
> {
  state: VisualErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): VisualErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('Visual failed to render', error);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        role="alert"
        className="flex min-h-[12rem] flex-col items-center justify-center gap-1.5 rounded-xl border border-error/40 bg-error-subtle/40 p-6 text-center"
      >
        <AlertTriangle className="h-6 w-6 text-error" aria-hidden />
        <Text size="sm" className="font-semibold text-foreground">
          {this.props.label} could not be displayed
        </Text>
        <Text size="caption" className="text-foreground-secondary">
          Something went wrong while rendering this visual.
        </Text>
        <button
          type="button"
          onClick={() => this.setState({ failed: false })}
          className="lv-focus-ring mt-2 flex h-8 items-center gap-1.5 rounded-full border border-border/70 bg-surface px-3 text-caption font-semibold text-foreground-muted shadow-sm transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          Try again
        </button>
      </div>
    );
  }
}
