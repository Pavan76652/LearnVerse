import { useId, type ReactNode } from 'react';
import { cn, Text } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Lesson illustration set. Same platform style as the dashboard artwork:
 * soft rounded geometry, sky→violet / emerald / amber gradients, and
 * low-opacity glow layers that read on light and dark surfaces.
 * Inline SVG = zero image requests, crisp at any size, no layout shift.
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

function useGradientIds(...tones: string[]) {
  const uid = useId().replace(/:/g, '');
  return tones.map((t) => `${uid}-${t}`);
}

/** Lesson hero scene: open laptop with live code, lightbulb moment, and orbiting sparkles. */
export function LessonHeroIllustration({ className }: { className?: string }) {
  const [sky, emerald, amber, violet] = useGradientIds('sky', 'emerald', 'amber', 'violet');
  const reduceMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 280 220" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
      </defs>

      {/* orbit */}
      <ellipse cx="140" cy="130" rx="118" ry="66" stroke={`url(#${violet})`} strokeWidth="1.5" strokeDasharray="3 7" opacity="0.45" />
      <circle cx="26" cy="152" r="4" fill={`url(#${emerald})`} opacity="0.85" />

      {/* laptop */}
      <g>
        <rect x="76" y="72" width="128" height="84" rx="10" fill={`url(#${sky})`} opacity="0.16" />
        <rect x="76" y="72" width="128" height="84" rx="10" stroke={`url(#${sky})`} strokeWidth="1.5" opacity="0.75" />
        <path d="M62 166c0-6 5-10 11-10h134c6 0 11 4 11 10v2H62v-2Z" fill={`url(#${violet})`} opacity="0.5" />
        <rect x="88" y="86" width="52" height="6" rx="3" fill={`url(#${violet})`} opacity="0.9" />
        <rect x="88" y="99" width="84" height="6" rx="3" fill={`url(#${sky})`} opacity="0.75" />
        <rect x="99" y="112" width="62" height="6" rx="3" fill={`url(#${emerald})`} opacity="0.8" />
        <rect x="99" y="125" width="38" height="6" rx="3" fill={`url(#${amber})`} opacity="0.8" />
        <path d="M178 118l10 9-10 9" stroke={`url(#${emerald})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* lightbulb moment */}
      <motion.g
        animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="226" cy="52" r="18" fill={`url(#${amber})`} opacity="0.22" />
        <path
          d="M226 38c-8 0-14 6-14 13 0 5 3 8 5 11 1.5 2 2 3.5 2 6h14c0-2.5.5-4 2-6 2-3 5-6 5-11 0-7-6-13-14-13Z"
          fill={`url(#${amber})`}
          opacity="0.95"
        />
        <rect x="220" y="70" width="12" height="4" rx="2" fill={`url(#${violet})`} opacity="0.8" />
        <path d="M226 30v-6M244 38l4-4M208 38l-4-4" stroke={`url(#${amber})`} strokeWidth="2.5" strokeLinecap="round" />
      </motion.g>

      {/* graduation cap */}
      <motion.g
        animate={reduceMotion ? undefined : { y: [0, -5, 0], rotate: [0, -2, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <path d="M52 66l26-11 26 11-26 11-26-11Z" fill={`url(#${sky})`} opacity="0.95" />
        <path d="M64 72v12c0 4 28 4 28 0V72l-14 6-14-6Z" fill={`url(#${violet})`} opacity="0.85" />
        <path d="M104 66v16" stroke={`url(#${amber})`} strokeWidth="2" strokeLinecap="round" />
        <circle cx="104" cy="85" r="3" fill={`url(#${amber})`} />
      </motion.g>

      {/* sparkles */}
      <motion.g
        animate={reduceMotion ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={46} y={34} size={8} fill={`url(#${amber})`} />
        <Sparkle x={258} y={140} size={6} fill={`url(#${violet})`} />
        <Sparkle x={150} y={26} size={5} fill={`url(#${emerald})`} opacity={0.85} />
      </motion.g>
    </svg>
  );
}

/** Py — the platform's snake mascot character, with graduation cap. */
export function PyCharacter({ className }: { className?: string }) {
  const [emerald, violet, amber, sky] = useGradientIds('emerald', 'violet', 'amber', 'sky');
  const reduceMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={violet!} tone="violet" />
        <Gradient id={amber!} tone="amber" />
        <Gradient id={sky!} tone="sky" />
      </defs>

      <circle cx="60" cy="68" r="44" fill={`url(#${emerald})`} opacity="0.1" />

      {/* coiled body */}
      <path
        d="M30 96c0-14 12-20 30-20s30 6 30 20"
        stroke={`url(#${emerald})`}
        strokeWidth="16"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M38 96c0-9 9-13 22-13s22 4 22 13"
        stroke={`url(#${violet})`}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* tail tip */}
      <motion.path
        d="M90 96c6 0 10-4 12-9"
        stroke={`url(#${emerald})`}
        strokeWidth="9"
        strokeLinecap="round"
        animate={reduceMotion ? undefined : { rotate: [0, 6, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '90px 96px' }}
      />

      {/* head */}
      <motion.g
        animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="60" cy="52" rx="26" ry="22" fill={`url(#${emerald})`} />
        <ellipse cx="60" cy="58" rx="16" ry="10" fill="#ffffff" opacity="0.25" />
        {/* eyes */}
        <circle cx="50" cy="48" r="6" fill="#ffffff" />
        <circle cx="70" cy="48" r="6" fill="#ffffff" />
        <circle cx="51.5" cy="49" r="2.6" fill="#0f172a" />
        <circle cx="71.5" cy="49" r="2.6" fill="#0f172a" />
        <circle cx="52.5" cy="48" r="0.9" fill="#ffffff" />
        <circle cx="72.5" cy="48" r="0.9" fill="#ffffff" />
        {/* smile + tongue */}
        <path d="M52 62c5 4 11 4 16 0" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <path d="M60 66v6m0 0l-3 3m3-3l3 3" stroke="#f43f5e" strokeWidth="1.8" strokeLinecap="round" />
        {/* graduation cap */}
        <path d="M38 36l22-10 22 10-22 10-22-10Z" fill={`url(#${violet})`} />
        <path d="M48 41v8c0 3 24 3 24 0v-8l-12 5-12-5Z" fill={`url(#${sky})`} opacity="0.9" />
        <path d="M82 36v12" stroke={`url(#${amber})`} strokeWidth="2" strokeLinecap="round" />
        <circle cx="82" cy="51" r="2.6" fill={`url(#${amber})`} />
      </motion.g>

      <motion.g
        animate={reduceMotion ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={22} y={40} size={5} fill={`url(#${amber})`} />
        <Sparkle x={100} y={72} size={4} fill={`url(#${violet})`} opacity={0.85} />
      </motion.g>
    </svg>
  );
}

export type ConceptVariant = 'coffee' | 'bank' | 'restaurant' | 'cricket' | 'school' | 'cart';

/** Concept scenes matching the six Story Mode scenarios, one per lesson. */
export function ConceptIllustration({
  variant,
  className,
}: {
  variant: ConceptVariant;
  className?: string;
}) {
  const [sky, emerald, amber, violet] = useGradientIds('sky', 'emerald', 'amber', 'violet');
  const reduceMotion = useReducedMotion();
  const g = { sky: `url(#${sky})`, emerald: `url(#${emerald})`, amber: `url(#${amber})`, violet: `url(#${violet})` };

  return (
    <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden focusable="false">
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
      </defs>

      <ellipse cx="100" cy="134" rx="66" ry="8" fill={g.sky} opacity="0.14" />

      {variant === 'coffee' ? (
        <g>
          {/* labelled cup with steam */}
          <path d="M64 58h64l-8 62c-1 6-6 10-12 10H84c-6 0-11-4-12-10l-8-62Z" fill={g.amber} opacity="0.9" />
          <path d="M64 58h64l-2 16H66l-2-16Z" fill="#ffffff" opacity="0.28" />
          <path d="M128 66h12c8 0 12 6 10 13-2 8-9 11-16 11h-3" stroke={g.amber} strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="76" y="88" width="40" height="18" rx="5" fill="#ffffff" opacity="0.92" />
          <rect x="81" y="93" width="30" height="3.5" rx="1.75" fill={g.violet} />
          <rect x="81" y="99" width="20" height="3.5" rx="1.75" fill={g.sky} opacity="0.8" />
          <motion.g
            animate={reduceMotion ? undefined : { y: [0, -5, 0], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M84 44c-3-6 3-8 0-14M98 46c-3-6 3-8 0-14M112 44c-3-6 3-8 0-14" stroke={g.sky} strokeWidth="3" strokeLinecap="round" />
          </motion.g>
          <Sparkle x={44} y={72} size={6} fill={g.violet} />
        </g>
      ) : null}

      {variant === 'bank' ? (
        <g>
          {/* vault door + key */}
          <rect x="46" y="34" width="88" height="94" rx="14" fill={g.sky} opacity="0.2" />
          <rect x="46" y="34" width="88" height="94" rx="14" stroke={g.sky} strokeWidth="2" opacity="0.8" />
          <circle cx="90" cy="81" r="27" stroke={g.violet} strokeWidth="5" />
          <motion.g
            animate={reduceMotion ? undefined : { rotate: [0, 30, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '90px 81px' }}
          >
            <path d="M90 60v42M69 81h42M75 66l30 30M105 66l-30 30" stroke={g.violet} strokeWidth="4" strokeLinecap="round" />
          </motion.g>
          <circle cx="90" cy="81" r="9" fill={g.amber} />
          <g>
            <circle cx="156" cy="66" r="11" stroke={g.amber} strokeWidth="5" />
            <path d="M156 77v34m0-10h10m-10-9h8" stroke={g.amber} strokeWidth="5" strokeLinecap="round" />
          </g>
          <Sparkle x={40} y={26} size={6} fill={g.emerald} />
        </g>
      ) : null}

      {variant === 'restaurant' ? (
        <g>
          {/* cloche + recipe card */}
          <path d="M52 96c0-22 19-38 44-38s44 16 44 38H52Z" fill={g.violet} opacity="0.85" />
          <path d="M62 90c3-14 15-24 30-26" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
          <circle cx="96" cy="52" r="5" fill={g.amber} />
          <rect x="42" y="96" width="108" height="7" rx="3.5" fill={g.sky} opacity="0.9" />
          <motion.g
            animate={reduceMotion ? undefined : { y: [0, -4, 0], rotate: [0, 2, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="128" y="24" width="46" height="56" rx="7" fill="#ffffff" opacity="0.94" />
            <rect x="128" y="24" width="46" height="56" rx="7" stroke={g.sky} strokeWidth="1.5" opacity="0.7" />
            <rect x="135" y="33" width="30" height="4" rx="2" fill={g.violet} />
            <rect x="135" y="43" width="24" height="3.5" rx="1.75" fill={g.sky} opacity="0.75" />
            <rect x="135" y="51" width="28" height="3.5" rx="1.75" fill={g.emerald} opacity="0.75" />
            <rect x="135" y="59" width="20" height="3.5" rx="1.75" fill={g.amber} opacity="0.75" />
            <path d="M135 70l4 4 8-8" stroke={g.emerald} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
          <Sparkle x={38} y={44} size={6} fill={g.amber} />
        </g>
      ) : null}

      {variant === 'cricket' ? (
        <g>
          {/* scoreboard + bat & ball */}
          <rect x="40" y="30" width="104" height="66" rx="10" fill="#0f172a" opacity="0.75" />
          <rect x="40" y="30" width="104" height="66" rx="10" stroke={g.sky} strokeWidth="2" opacity="0.8" />
          <text x="92" y="62" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fbbf24" fontFamily="ui-monospace, monospace">
            186/4
          </text>
          <text x="92" y="84" textAnchor="middle" fontSize="12" fontWeight="600" fill="#7dd3fc" fontFamily="ui-monospace, monospace">
            OVERS 19.2
          </text>
          <rect x="52" y="96" width="6" height="24" fill={g.violet} opacity="0.7" />
          <rect x="126" y="96" width="6" height="24" fill={g.violet} opacity="0.7" />
          <g transform="rotate(-32 160 108)">
            <rect x="154" y="82" width="12" height="42" rx="5" fill={g.amber} />
            <rect x="156" y="118" width="8" height="14" rx="4" fill={g.violet} />
          </g>
          <motion.circle
            cx="132"
            cy="122"
            r="7"
            fill={g.emerald}
            animate={reduceMotion ? undefined : { x: [0, -46, 0], y: [0, -16, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <Sparkle x={36} y={22} size={6} fill={g.amber} />
        </g>
      ) : null}

      {variant === 'school' ? (
        <g>
          {/* blackboard + cap */}
          <rect x="44" y="34" width="112" height="74" rx="8" fill={g.emerald} opacity="0.2" />
          <rect x="44" y="34" width="112" height="74" rx="8" stroke={g.emerald} strokeWidth="2.5" opacity="0.85" />
          <rect x="56" y="48" width="52" height="5" rx="2.5" fill="#ffffff" opacity="0.75" />
          <rect x="56" y="60" width="72" height="5" rx="2.5" fill="#ffffff" opacity="0.5" />
          <rect x="56" y="72" width="40" height="5" rx="2.5" fill="#ffffff" opacity="0.5" />
          <text x="136" y="96" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fbbf24">
            A+
          </text>
          <rect x="88" y="108" width="24" height="16" rx="3" fill={g.violet} opacity="0.7" />
          <motion.g
            animate={reduceMotion ? undefined : { y: [0, -4, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M20 58l22-9 22 9-22 9-22-9Z" fill={g.sky} />
            <path d="M30 63v9c0 3 24 3 24 0v-9l-12 5-12-5Z" fill={g.violet} opacity="0.9" />
          </motion.g>
          <Sparkle x={168} y={28} size={6} fill={g.amber} />
        </g>
      ) : null}

      {variant === 'cart' ? (
        <g>
          {/* shopping cart with ordered boxes */}
          <path d="M36 40h14l12 56h74l12-40H70" stroke={g.sky} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <motion.g
            animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="72" y="52" width="20" height="20" rx="4" fill={g.amber} />
            <rect x="96" y="46" width="20" height="26" rx="4" fill={g.emerald} />
            <rect x="120" y="52" width="20" height="20" rx="4" fill={g.violet} />
            <text x="82" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">0</text>
            <text x="106" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">1</text>
            <text x="130" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">2</text>
          </motion.g>
          <circle cx="72" cy="112" r="9" fill={g.violet} />
          <circle cx="72" cy="112" r="3.5" fill="#ffffff" opacity="0.85" />
          <circle cx="128" cy="112" r="9" fill={g.violet} />
          <circle cx="128" cy="112" r="3.5" fill="#ffffff" opacity="0.85" />
          <Sparkle x={166} y={36} size={6} fill={g.amber} />
        </g>
      ) : null}
    </svg>
  );
}

/** Horizontal learning-flow infographic with gradient step nodes. */
export function ProcessInfographic({
  steps,
  className,
}: {
  steps: Array<{ icon: ReactNode; title: string; caption: string; tone?: Tone }>;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const tones: Tone[] = ['sky', 'violet', 'emerald', 'amber'];

  return (
    <div className={cn('relative', className)}>
      <div
        className="pointer-events-none absolute left-[12%] right-[12%] top-6 hidden h-px bg-gradient-to-r from-sky-500/40 via-violet-500/40 to-amber-500/40 sm:block"
        aria-hidden
      />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const tone = step.tone ?? tones[i % tones.length]!;
          const [from, to] = PALETTE[tone];
          return (
            <motion.li
              key={step.title}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center gap-2 text-center"
            >
              <span
                className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              >
                {step.icon}
              </span>
              <Text size="sm" className="font-semibold">
                {step.title}
              </Text>
              <Text size="sm" className="text-foreground-muted">
                {step.caption}
              </Text>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
