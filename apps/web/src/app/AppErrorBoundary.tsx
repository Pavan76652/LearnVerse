import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[AppErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
          <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
          <p className="max-w-md text-sm text-foreground-muted">{this.state.message}</p>
          <button
            type="button"
            className="rounded-lv bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.assign('/');
            }}
          >
            Go home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
