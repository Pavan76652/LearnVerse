import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { ScrollToTop } from '../../components/ScrollToTop';

function RouteLoadingFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" role="status">
      <div className="lv-skeleton-shimmer h-8 w-56 rounded-lg" />
      <div className="lv-skeleton-shimmer h-4 w-80 max-w-full rounded" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="lv-skeleton-shimmer h-40 rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

export function RootLayout() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Outlet />
      </Suspense>
    </>
  );
}
