import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export type ScrollToTopOptions = {
  /** Override scroll behavior. Defaults to smooth, or auto when reduced-motion is preferred. */
  behavior?: ScrollBehavior;
};

function resolveBehavior(override?: ScrollBehavior): ScrollBehavior {
  if (override) return override;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'auto';
  }
  return 'smooth';
}

/** Smoothly scrolls the window to the top. */
export function scrollWindowToTop(options: ScrollToTopOptions = {}): void {
  const behavior = resolveBehavior(options.behavior);
  window.scrollTo({ top: 0, left: 0, behavior });
}

/** Smoothly scrolls to a hash target when present; otherwise scrolls to top. */
export function scrollToLocationHash(hash: string, options: ScrollToTopOptions = {}): void {
  const behavior = resolveBehavior(options.behavior);
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id) {
    scrollWindowToTop({ behavior });
    return;
  }

  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior, block: 'start' });
    return;
  }

  scrollWindowToTop({ behavior });
}

type LocationSnapshot = {
  pathname: string;
  hash: string;
  search: string;
};

/**
 * App-wide scroll reset on route changes.
 *
 * - Pathname change → smooth scroll to top
 * - Hash present → scroll to that element (deep links / in-page anchors)
 * - Search-only change on the same path → preserve scroll (filters, tabs)
 *
 * Mount once under the router (e.g. RootLayout). Does not wrap or alter layouts.
 */
export function ScrollToTop({ behavior }: ScrollToTopOptions = {}) {
  const { pathname, hash, search } = useLocation();
  const previous = useRef<LocationSnapshot | null>(null);

  // Own scroll restoration so the browser does not restore mid-page on back/forward.
  useEffect(() => {
    const prior = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = prior;
    };
  }, []);

  useEffect(() => {
    const prev = previous.current;
    previous.current = { pathname, hash, search };

    const pathChanged = !prev || prev.pathname !== pathname;
    const hashChanged = Boolean(prev && prev.hash !== hash);
    const searchOnly =
      Boolean(prev) &&
      !pathChanged &&
      !hashChanged &&
      prev!.search !== search;

    // Filters / query toggles on the same page: keep the user's place.
    if (searchOnly) {
      return;
    }

    const run = () => {
      if (hash) {
        scrollToLocationHash(hash, { behavior });
        return;
      }
      scrollWindowToTop({ behavior });
    };

    // Wait a frame so lazy route content can mount before hash targets resolve.
    const frame = window.requestAnimationFrame(() => {
      window.setTimeout(run, 0);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash, search, behavior]);

  return null;
}
