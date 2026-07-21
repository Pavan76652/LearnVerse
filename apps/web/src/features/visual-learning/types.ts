import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * One visual inside the container — typically a flowchart, mind map,
 * timeline, memory diagram, infographic, or interactive diagram, but any
 * JSX works. The container is engine-agnostic by design.
 */
export interface VisualLearningItem {
  id: string;
  /** Tab label, e.g. "Flowchart". */
  label: string;
  icon?: LucideIcon;
  /** Short line shown above the visual when active. */
  description?: string;
  content: ReactNode;
}

const NOTES_PREFIX = 'lv-visual-notes';

export function loadVisualNote(storageKey: string, itemId: string): string {
  try {
    return globalThis.localStorage?.getItem(`${NOTES_PREFIX}:${storageKey}:${itemId}`) ?? '';
  } catch {
    return '';
  }
}

export function saveVisualNote(storageKey: string, itemId: string, note: string): void {
  try {
    const key = `${NOTES_PREFIX}:${storageKey}:${itemId}`;
    if (note.trim()) globalThis.localStorage?.setItem(key, note);
    else globalThis.localStorage?.removeItem(key);
  } catch {
    // Storage may be unavailable (private mode); notes just don't persist.
  }
}
