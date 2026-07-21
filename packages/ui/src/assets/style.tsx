/**
 * Visual asset style foundation — the single illustration language used by
 * every icon, badge, and illustration on the platform:
 *
 * - Soft rounded geometry, no hard corners
 * - Sky→violet / emerald / amber / violet gradient pairs
 * - Low-opacity glow layers that read on light and dark surfaces
 * - Four-point sparkles as the signature accent
 * - Inline SVG only: zero network requests, crisp at any size, no layout shift
 */
import { useId } from 'react';

/** Gradient pairs shared by all platform artwork. */
export const ILLUSTRATION_PALETTE = {
  sky: ['#38bdf8', '#6366f1'],
  emerald: ['#34d399', '#0ea5e9'],
  amber: ['#fbbf24', '#f97316'],
  violet: ['#a78bfa', '#38bdf8'],
  rose: ['#fb7185', '#a78bfa'],
} as const;

export type IllustrationTone = keyof typeof ILLUSTRATION_PALETTE;

/** SVG linearGradient in a palette tone. Place inside `<defs>`. */
export function Gradient({ id, tone, rotate = 0 }: { id: string; tone: IllustrationTone; rotate?: number }) {
  const [from, to] = ILLUSTRATION_PALETTE[tone];
  return (
    <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform={`rotate(${rotate})`}>
      <stop offset="0%" stopColor={from} />
      <stop offset="100%" stopColor={to} />
    </linearGradient>
  );
}

/** Signature four-point sparkle accent. */
export function Sparkle({
  x,
  y,
  size,
  fill,
  opacity = 1,
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  opacity?: number;
}) {
  return (
    <path
      d={`M${x} ${y - size} Q${x + size * 0.2} ${y - size * 0.2} ${x + size} ${y} Q${x + size * 0.2} ${y + size * 0.2} ${x} ${y + size} Q${x - size * 0.2} ${y + size * 0.2} ${x - size} ${y} Q${x - size * 0.2} ${y - size * 0.2} ${x} ${y - size}Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/**
 * Stable per-instance SVG gradient ids (sanitized for `url(#…)` references).
 * Returns one id per requested tone name.
 */
export function useGradientIds<T extends string[]>(...tones: T): string[] {
  const uid = useId().replace(/:/g, '');
  return tones.map((tone) => `${uid}-${tone}`);
}
