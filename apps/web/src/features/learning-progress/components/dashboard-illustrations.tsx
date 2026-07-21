import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from './dashboard-motion';

/**
 * Dashboard illustration set. All artwork is inline SVG in one shared style:
 * soft rounded geometry, sky→violet / emerald / amber gradients, and low-opacity
 * glow layers that read well on both light and dark surfaces. Inline SVG means
 * zero image requests, crisp rendering at any size, and no layout shift.
 */

const PALETTE = {
  sky: ['#38bdf8', '#6366f1'],
  emerald: ['#34d399', '#0ea5e9'],
  amber: ['#fbbf24', '#f97316'],
  violet: ['#a78bfa', '#38bdf8'],
} as const;

type Tone = keyof typeof PALETTE;

function Gradient({ id, tone, rotate = 0 }: { id: string; tone: Tone; rotate?: number }) {
  const [from, to] = PALETTE[tone];
  return (
    <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform={`rotate(${rotate})`}>
      <stop offset="0%" stopColor={from} />
      <stop offset="100%" stopColor={to} />
    </linearGradient>
  );
}

function Sparkle({ x, y, size, fill, opacity = 1 }: { x: number; y: number; size: number; fill: string; opacity?: number }) {
  return (
    <path
      d={`M${x} ${y - size} Q${x + size * 0.2} ${y - size * 0.2} ${x + size} ${y} Q${x + size * 0.2} ${y + size * 0.2} ${x} ${y + size} Q${x - size * 0.2} ${y + size * 0.2} ${x - size} ${y} Q${x - size * 0.2} ${y - size * 0.2} ${x} ${y - size}Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/** Hero scene: code window, orbiting ring, and a rocket climbing past sparkles. */
export function HeroIllustration({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduceMotion = useReducedMotion();
  const sky = `${uid}-sky`;
  const emerald = `${uid}-emerald`;
  const amber = `${uid}-amber`;
  const violet = `${uid}-violet`;

  return (
    <svg viewBox="0 0 320 250" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={sky} tone="sky" />
        <Gradient id={emerald} tone="emerald" />
        <Gradient id={amber} tone="amber" />
        <Gradient id={violet} tone="violet" />
      </defs>

      {/* orbit ring */}
      <ellipse
        cx="150"
        cy="135"
        rx="130"
        ry="78"
        stroke={`url(#${violet})`}
        strokeWidth="1.5"
        strokeDasharray="3 7"
        opacity="0.5"
      />
      <circle cx="24" cy="160" r="5" fill={`url(#${emerald})`} opacity="0.9" />

      {/* planet */}
      <circle cx="52" cy="210" r="18" fill={`url(#${sky})`} opacity="0.85" />
      <ellipse cx="52" cy="210" rx="27" ry="7" stroke={`url(#${amber})`} strokeWidth="1.5" opacity="0.7" />
      <circle cx="46" cy="204" r="4" fill="#ffffff" opacity="0.35" />

      {/* code window */}
      <g>
        <rect x="70" y="72" width="152" height="112" rx="14" fill={`url(#${sky})`} opacity="0.14" />
        <rect
          x="70"
          y="72"
          width="152"
          height="112"
          rx="14"
          stroke={`url(#${sky})`}
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="86" cy="88" r="3.5" fill="#f87171" />
        <circle cx="98" cy="88" r="3.5" fill="#fbbf24" />
        <circle cx="110" cy="88" r="3.5" fill="#34d399" />
        <line x1="70" y1="100" x2="222" y2="100" stroke={`url(#${sky})`} strokeWidth="1" opacity="0.35" />
        <rect x="84" y="112" width="58" height="7" rx="3.5" fill={`url(#${violet})`} opacity="0.9" />
        <rect x="84" y="127" width="94" height="7" rx="3.5" fill={`url(#${sky})`} opacity="0.75" />
        <rect x="96" y="142" width="70" height="7" rx="3.5" fill={`url(#${emerald})`} opacity="0.8" />
        <rect x="96" y="157" width="44" height="7" rx="3.5" fill={`url(#${amber})`} opacity="0.8" />
        <path
          d="M196 138l12 10-12 10"
          stroke={`url(#${emerald})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* rocket */}
      <motion.g
        animate={reduceMotion ? undefined : { y: [0, -8, 0], x: [0, 3, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="rotate(38 262 76)">
          <path
            d="M262 34c10 10 14 26 14 40l-14 14-14-14c0-14 4-30 14-40Z"
            fill={`url(#${sky})`}
            opacity="0.95"
          />
          <circle cx="262" cy="62" r="7" fill="#0f172a" opacity="0.25" />
          <circle cx="262" cy="62" r="4.5" fill="#e0f2fe" />
          <path d="M248 74l-8 14 12-4Z" fill={`url(#${violet})`} />
          <path d="M276 74l8 14-12-4Z" fill={`url(#${violet})`} />
          <path d="M262 92c-3 6-3 12 0 18 3-6 3-12 0-18Z" fill={`url(#${amber})`} />
        </g>
        <circle cx="238" cy="118" r="2.5" fill={`url(#${amber})`} opacity="0.8" />
        <circle cx="228" cy="132" r="2" fill={`url(#${amber})`} opacity="0.55" />
        <circle cx="220" cy="144" r="1.5" fill={`url(#${amber})`} opacity="0.35" />
      </motion.g>

      {/* sparkles */}
      <motion.g
        animate={reduceMotion ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={54} y={52} size={9} fill={`url(#${amber})`} />
        <Sparkle x={294} y={158} size={7} fill={`url(#${violet})`} />
        <Sparkle x={120} y={34} size={5} fill={`url(#${emerald})`} opacity={0.85} />
      </motion.g>
    </svg>
  );
}

/** Friendly mentor bot with a sparkle chat bubble. */
export function MentorIllustration({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduceMotion = useReducedMotion();
  const violet = `${uid}-violet`;
  const sky = `${uid}-sky`;
  const amber = `${uid}-amber`;

  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={violet} tone="violet" />
        <Gradient id={sky} tone="sky" />
        <Gradient id={amber} tone="amber" />
      </defs>

      {/* glow */}
      <circle cx="58" cy="66" r="44" fill={`url(#${violet})`} opacity="0.12" />

      {/* chat bubble */}
      <motion.g
        animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="76" y="8" width="36" height="26" rx="10" fill={`url(#${amber})`} opacity="0.95" />
        <path d="M84 32l-4 8 12-6Z" fill={`url(#${amber})`} opacity="0.95" />
        <Sparkle x={94} y={21} size={7} fill="#ffffff" opacity={0.95} />
      </motion.g>

      {/* antenna */}
      <line x1="58" y1="30" x2="58" y2="42" stroke={`url(#${sky})`} strokeWidth="2.5" strokeLinecap="round" />
      <motion.circle
        cx="58"
        cy="26"
        r="4.5"
        fill={`url(#${amber})`}
        animate={reduceMotion ? undefined : { opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* head */}
      <rect x="34" y="42" width="48" height="34" rx="14" fill={`url(#${sky})`} />
      <rect x="41" y="49" width="34" height="20" rx="9" fill="#0f172a" opacity="0.28" />
      <circle cx="50" cy="59" r="4" fill="#ffffff" />
      <circle cx="66" cy="59" r="4" fill="#ffffff" />
      <circle cx="51.5" cy="57.5" r="1.4" fill="#0ea5e9" />
      <circle cx="67.5" cy="57.5" r="1.4" fill="#0ea5e9" />

      {/* ears */}
      <rect x="28" y="52" width="6" height="14" rx="3" fill={`url(#${violet})`} />
      <rect x="82" y="52" width="6" height="14" rx="3" fill={`url(#${violet})`} />

      {/* body */}
      <rect x="40" y="80" width="36" height="26" rx="11" fill={`url(#${violet})`} opacity="0.9" />
      <motion.circle
        cx="58"
        cy="93"
        r="6"
        fill="#ffffff"
        opacity="0.9"
        animate={reduceMotion ? undefined : { scale: [1, 1.15, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '58px 93px' }}
      />
      <circle cx="58" cy="93" r="3" fill={`url(#${sky})`} />

      {/* arms */}
      <rect x="30" y="84" width="8" height="16" rx="4" fill={`url(#${sky})`} opacity="0.85" />
      <rect x="78" y="84" width="8" height="16" rx="4" fill={`url(#${sky})`} opacity="0.85" />
    </svg>
  );
}

/** Empty state: open book with a growing sprout — a fresh start. */
export function EmptyStateIllustration({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const emerald = `${uid}-emerald`;
  const sky = `${uid}-sky`;
  const amber = `${uid}-amber`;

  return (
    <svg viewBox="0 0 200 130" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={emerald} tone="emerald" />
        <Gradient id={sky} tone="sky" />
        <Gradient id={amber} tone="amber" />
      </defs>

      <ellipse cx="100" cy="116" rx="64" ry="8" fill={`url(#${sky})`} opacity="0.15" />

      {/* open book */}
      <path
        d="M40 96c18-8 40-8 58 0V52c-18-8-40-8-58 0v44Z"
        fill={`url(#${sky})`}
        opacity="0.25"
      />
      <path
        d="M160 96c-18-8-40-8-58 0V52c18-8 40-8 58 0v44Z"
        fill={`url(#${sky})`}
        opacity="0.4"
      />
      <path
        d="M40 96c18-8 40-8 58 0M160 96c-18-8-40-8-58 0M40 96V52c18-8 40-8 58 0m62 44V52c-18-8-40-8-58 0m0 44V52"
        stroke={`url(#${sky})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* page lines */}
      <path d="M52 62c12-4 26-5 38-3M52 74c12-4 26-5 38-3" stroke={`url(#${sky})`} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M148 62c-12-4-26-5-38-3M148 74c-12-4-26-5-38-3" stroke={`url(#${sky})`} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />

      {/* sprout */}
      <path d="M100 52V30" stroke={`url(#${emerald})`} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M100 38c-2-9-10-13-18-12 1 9 9 14 18 12Z" fill={`url(#${emerald})`} />
      <path d="M100 32c2-9 10-13 18-12-1 9-9 14-18 12Z" fill={`url(#${emerald})`} opacity="0.8" />

      <Sparkle x={64} y={26} size={6} fill={`url(#${amber})`} />
      <Sparkle x={140} y={20} size={4.5} fill={`url(#${amber})`} opacity={0.8} />
      <circle cx="158" cy="38" r="2.5" fill={`url(#${emerald})`} opacity="0.7" />
    </svg>
  );
}

/** Achievement medal icon with tiered gradient tones. */
export function AchievementMedal({ tone = 'amber', className }: { tone?: Tone; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const grad = `${uid}-medal`;

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={grad} tone={tone} />
      </defs>
      {/* ribbons */}
      <path d="M22 4h-8l8 22 8-6-8-16Z" fill={`url(#${grad})`} opacity="0.6" />
      <path d="M42 4h8l-8 22-8-6 8-16Z" fill={`url(#${grad})`} opacity="0.6" />
      {/* medal */}
      <circle cx="32" cy="38" r="19" fill={`url(#${grad})`} />
      <circle cx="32" cy="38" r="14" fill="#ffffff" opacity="0.22" />
      <path
        d="M32 28l3 6.2 6.8 1-4.9 4.8 1.2 6.8L32 43.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1L32 28Z"
        fill="#ffffff"
        opacity="0.95"
      />
    </svg>
  );
}

/** Animated radial progress ring with gradient stroke (no per-frame React state). */
export function ProgressRing({
  value,
  size = 92,
  strokeWidth = 9,
  tone = 'emerald',
  children,
  className,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: Tone;
  children?: ReactNode;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const grad = `${uid}-ring`;
  const reduceMotion = useReducedMotion();
  const target = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - target / 100);

  return (
    <div
      className={className ?? 'relative inline-flex items-center justify-center'}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${target}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <Gradient id={grad} tone={tone} />
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="stroke-background-subtle"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={`url(#${grad})`}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={reduceMotion ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: reduceMotion ? 0 : 1.1, delay: reduceMotion ? 0 : 0.25, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
