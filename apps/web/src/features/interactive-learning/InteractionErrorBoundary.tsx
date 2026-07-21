import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '@learnverse/ui';

export interface InteractionErrorBoundaryProps {
  /** Human-readable activity label used in the recovery card. */
  label?: string;
  children: ReactNode;
  onError?: (error: unknown) => void;
  className?: string;
}

interface InteractionErrorBoundaryState {
  failed: boolean;
}

/**
 * Isolates a broken interaction so one activity cannot crash the lesson,
 * story scene, or CMS preview surface.
 */
export class InteractionErrorBoundary extends Component<
  InteractionErrorBoundaryProps,
  InteractionErrorBoundaryState
> {
  state: InteractionErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): InteractionErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Interactive learning activity failed', error, info.componentStack);
    this.props.onError?.(error);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;

    return (
      <ErrorState
        className={this.props.className ?? 'min-h-[10rem] py-10'}
        title={`${this.props.label ?? 'This activity'} could not be displayed`}
        description="Something went wrong while rendering this interaction. You can retry without leaving the lesson."
        onRetry={() => this.setState({ failed: false })}
        retryLabel="Try again"
      />
    );
  }
}
