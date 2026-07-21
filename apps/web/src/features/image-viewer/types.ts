import type { ReactNode } from 'react';

/** Design-system accent tones for markers and annotation pins. */
export type ImageViewerTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

export interface ImageViewerToneStyle {
  /** Solid marker fill with readable foreground. */
  dot: string;
  /** Accent text. */
  text: string;
  /** Border accent. */
  border: string;
}

export const IMAGE_VIEWER_TONES: Record<ImageViewerTone, ImageViewerToneStyle> = {
  primary: { dot: 'bg-primary text-primary-foreground', text: 'text-primary', border: 'border-primary/50' },
  sky: { dot: 'bg-sky-500 text-white', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-500/50' },
  violet: { dot: 'bg-violet-500 text-white', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-500/50' },
  emerald: { dot: 'bg-emerald-500 text-white', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/50' },
  amber: { dot: 'bg-amber-500 text-white', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/50' },
  rose: { dot: 'bg-rose-500 text-white', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/50' },
};

/** Always-visible text callout pinned to a point on the image. */
export interface ImageAnnotation {
  id: string;
  /** Position as a percentage of the image, 0–100. */
  x: number;
  y: number;
  text: string;
  tone?: ImageViewerTone;
}

/** Interactive numbered marker that reveals an explanation on hover/tap. */
export interface ImageHotspot {
  id: string;
  /** Position as a percentage of the image, 0–100. */
  x: number;
  y: number;
  label: string;
  description?: string;
  tone?: ImageViewerTone;
}

/**
 * One image in the viewer. Provide either `src` (PNG, JPG, WEBP, or an .svg
 * URL) or `svg` (an inline SVG element). Annotations and hotspots are
 * positioned in percentages so they stay attached at any size or zoom.
 */
export interface ViewerImage {
  id: string;
  src?: string;
  svg?: ReactNode;
  alt: string;
  caption?: string;
  annotations?: ImageAnnotation[];
  hotspots?: ImageHotspot[];
}
