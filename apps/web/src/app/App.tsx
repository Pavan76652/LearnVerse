import { AppProviders } from './providers';
import { AppRouter } from './router';
import { AppErrorBoundary } from './AppErrorBoundary';

export function App() {
  return (
    <AppErrorBoundary>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </AppErrorBoundary>
  );
}