import { useEffect, useMemo, useState } from 'react';

/**
 * Scroll spy over a list of element DOM ids.
 *
 * Observes every target with a viewport band biased toward the upper third
 * of the screen; the first id (in list order) inside the band is active.
 * Falls back to the first id before any scrolling happens.
 */
export function useScrollSpy(domIds: string[]): string | null {
  const key = domIds.join('|');
  const ids = useMemo(() => (key ? key.split('|') : []), [key]);
  const [activeId, setActiveId] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (ids.length === 0) return;
    setActiveId((current) => current ?? ids[0] ?? null);

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        for (const id of ids) {
          if (visible.has(id)) {
            setActiveId(id);
            return;
          }
        }
      },
      // Top offset accounts for sticky headers; the bottom margin keeps the
      // focus band in the upper part of the viewport.
      { rootMargin: '-104px 0px -55% 0px', threshold: [0, 0.05] },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}
