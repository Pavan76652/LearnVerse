/**
 * Core illustration scenes — inline SVG in the platform's single style:
 * soft rounded geometry, palette gradients, glow layers, sparkle accents.
 * Theme-agnostic (reads well on light and dark) with gentle idle motion.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn.js';
import { Gradient, Sparkle, useGradientIds } from '../style.js';

export interface IllustrationProps {
  className?: string;
  /** Accessible label; omit for decorative use. */
  label?: string;
}

function svgA11y(label?: string) {
  return label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);
}

/** Learning scene: open book with rising progress bars and a floating cap. */
export function LearningIllustration({ className, label }: IllustrationProps) {
  const [sky, emerald, amber, violet] = useGradientIds('sky', 'emerald', 'amber', 'violet');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 240 180" fill="none" className={cn('h-auto w-full', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
      </defs>
      <ellipse cx="120" cy="150" rx="86" ry="14" fill={`url(#${violet})`} opacity="0.12" />
      {/* open book */}
      <path d="M42 118V58c26-12 50-12 78-2 28-10 52-10 78 2v60c-26-10-50-10-78 0-28-10-52-10-78 0Z" fill={`url(#${sky})`} opacity="0.16" />
      <path d="M42 118V58c26-12 50-12 78-2 28-10 52-10 78 2v60c-26-10-50-10-78 0-28-10-52-10-78 0Z" stroke={`url(#${sky})`} strokeWidth="2" opacity="0.8" />
      <path d="M120 56v62" stroke={`url(#${violet})`} strokeWidth="2" opacity="0.6" />
      <rect x="56" y="70" width="44" height="5" rx="2.5" fill={`url(#${violet})`} opacity="0.85" />
      <rect x="56" y="82" width="52" height="5" rx="2.5" fill={`url(#${sky})`} opacity="0.7" />
      <rect x="56" y="94" width="36" height="5" rx="2.5" fill={`url(#${emerald})`} opacity="0.75" />
      {/* rising bars */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="136" y="92" width="10" height="18" rx="3" fill={`url(#${sky})`} opacity="0.85" />
        <rect x="152" y="82" width="10" height="28" rx="3" fill={`url(#${emerald})`} opacity="0.9" />
        <rect x="168" y="70" width="10" height="40" rx="3" fill={`url(#${amber})`} opacity="0.9" />
      </motion.g>
      {/* floating cap */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -6, 0], rotate: [0, -2, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M156 34l24-10 24 10-24 10-24-10Z" fill={`url(#${sky})`} />
        <path d="M167 40v10c0 3.5 26 3.5 26 0V40l-13 5.5L167 40Z" fill={`url(#${violet})`} opacity="0.85" />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={36} y={36} size={7} fill={`url(#${amber})`} />
        <Sparkle x={212} y={122} size={5} fill={`url(#${violet})`} />
      </motion.g>
    </svg>
  );
}

/** Friendly AI mentor bot with signal waves and sparkles. */
export function AiMentorIllustration({ className, label }: IllustrationProps) {
  const [sky, violet, emerald, amber] = useGradientIds('sky', 'violet', 'emerald', 'amber');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 200 180" fill="none" className={cn('h-auto w-full', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={violet!} tone="violet" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={amber!} tone="amber" />
      </defs>
      <circle cx="100" cy="92" r="70" fill={`url(#${violet})`} opacity="0.1" />
      <motion.g
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* antenna */}
        <path d="M100 30v-10" stroke={`url(#${amber})`} strokeWidth="3" strokeLinecap="round" />
        <motion.circle
          cx="100"
          cy="16"
          r="5"
          fill={`url(#${amber})`}
          animate={reduce ? undefined : { scale: [1, 1.25, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 16px' }}
        />
        {/* head */}
        <rect x="58" y="30" width="84" height="64" rx="20" fill={`url(#${sky})`} opacity="0.95" />
        <rect x="70" y="46" width="60" height="32" rx="14" fill="#0f172a" opacity="0.75" />
        {/* eyes */}
        <motion.g
          animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
          style={{ transformOrigin: '100px 62px' }}
        >
          <circle cx="86" cy="62" r="6" fill={`url(#${emerald})`} />
          <circle cx="114" cy="62" r="6" fill={`url(#${emerald})`} />
        </motion.g>
        {/* body */}
        <rect x="72" y="100" width="56" height="42" rx="16" fill={`url(#${violet})`} opacity="0.9" />
        <circle cx="100" cy="120" r="9" fill="#fff" opacity="0.28" />
        <path d="M96 120l3 3 6-6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* arms */}
        <path d="M72 112c-10 0-16 6-16 14" stroke={`url(#${sky})`} strokeWidth="6" strokeLinecap="round" />
        <motion.path
          d="M128 112c12 0 18-8 18-18"
          stroke={`url(#${sky})`}
          strokeWidth="6"
          strokeLinecap="round"
          animate={reduce ? undefined : { rotate: [0, 8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '128px 112px' }}
        />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={40} y={44} size={7} fill={`url(#${violet})`} />
        <Sparkle x={164} y={64} size={5} fill={`url(#${amber})`} />
        <Sparkle x={156} y={140} size={6} fill={`url(#${emerald})`} opacity={0.85} />
      </motion.g>
    </svg>
  );
}

/** Code editor window with typing cursor and running output. */
export function CodingIllustration({ className, label }: IllustrationProps) {
  const [sky, emerald, amber, violet] = useGradientIds('sky', 'emerald', 'amber', 'violet');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 240 180" fill="none" className={cn('h-auto w-full', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
      </defs>
      <rect x="34" y="28" width="172" height="120" rx="14" fill={`url(#${sky})`} opacity="0.14" />
      <rect x="34" y="28" width="172" height="120" rx="14" stroke={`url(#${sky})`} strokeWidth="2" opacity="0.8" />
      <circle cx="52" cy="44" r="4" fill={`url(#${amber})`} />
      <circle cx="66" cy="44" r="4" fill={`url(#${emerald})`} />
      <circle cx="80" cy="44" r="4" fill={`url(#${violet})`} />
      <path d="M34 56h172" stroke={`url(#${sky})`} strokeWidth="1.5" opacity="0.4" />
      <rect x="50" y="68" width="58" height="6" rx="3" fill={`url(#${violet})`} opacity="0.9" />
      <rect x="62" y="82" width="84" height="6" rx="3" fill={`url(#${sky})`} opacity="0.75" />
      <rect x="62" y="96" width="64" height="6" rx="3" fill={`url(#${emerald})`} opacity="0.8" />
      <rect x="50" y="110" width="42" height="6" rx="3" fill={`url(#${amber})`} opacity="0.8" />
      <motion.rect
        x="98"
        y="108"
        width="3"
        height="10"
        rx="1.5"
        fill={`url(#${violet})`}
        animate={reduce ? undefined : { opacity: [1, 0, 1] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
      />
      {/* output chip */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="150" y="118" width="72" height="34" rx="10" fill={`url(#${emerald})`} opacity="0.2" />
        <rect x="150" y="118" width="72" height="34" rx="10" stroke={`url(#${emerald})`} strokeWidth="1.5" opacity="0.9" />
        <path d="M160 130l7 5-7 5" stroke={`url(#${emerald})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="174" y="132" width="38" height="5" rx="2.5" fill={`url(#${emerald})`} opacity="0.85" />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={28} y={148} size={5} fill={`url(#${violet})`} />
        <Sparkle x={214} y={22} size={7} fill={`url(#${amber})`} />
      </motion.g>
    </svg>
  );
}

/** Celebration scene: trophy podium with confetti sparkles. */
export function CelebrationIllustration({ className, label }: IllustrationProps) {
  const [amber, violet, emerald, sky] = useGradientIds('amber', 'violet', 'emerald', 'sky');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 220 180" fill="none" className={cn('h-auto w-full', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
        <Gradient id={emerald!} tone="emerald" />
        <Gradient id={sky!} tone="sky" />
      </defs>
      {/* podium */}
      <rect x="42" y="122" width="44" height="34" rx="6" fill={`url(#${sky})`} opacity="0.55" />
      <rect x="88" y="106" width="44" height="50" rx="6" fill={`url(#${violet})`} opacity="0.75" />
      <rect x="134" y="130" width="44" height="26" rx="6" fill={`url(#${emerald})`} opacity="0.55" />
      {/* trophy */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M96 44h28v16a14 14 0 0 1-28 0V44Z" fill={`url(#${amber})`} />
        <path
          d="M96 47h-6a3 3 0 0 0-3 3c0 6 4.5 10.5 10.5 10.5M124 47h6a3 3 0 0 1 3 3c0 6-4.5 10.5-10.5 10.5"
          stroke={`url(#${amber})`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M106 73h8v8h-8z" fill={`url(#${amber})`} opacity="0.9" />
        <rect x="99" y="81" width="22" height="7" rx="3" fill={`url(#${violet})`} />
        <Sparkle x={110} y={56} size={5} fill="#fff" opacity={0.85} />
      </motion.g>
      {/* confetti */}
      <motion.g
        animate={reduce ? undefined : { y: [0, 6, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="46" cy="52" r="4" fill={`url(#${emerald})`} />
        <rect x="168" y="44" width="8" height="8" rx="2" fill={`url(#${sky})`} transform="rotate(20 172 48)" />
        <circle cx="188" cy="92" r="3.5" fill={`url(#${amber})`} />
        <rect x="24" y="96" width="7" height="7" rx="2" fill={`url(#${violet})`} transform="rotate(-16 27 99)" />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      >
        <Sparkle x={64} y={30} size={7} fill={`url(#${amber})`} />
        <Sparkle x={156} y={20} size={5} fill={`url(#${violet})`} />
        <Sparkle x={200} y={132} size={5} fill={`url(#${emerald})`} />
      </motion.g>
    </svg>
  );
}

/** Empty state: open box releasing gentle sparkles. */
export function EmptyBoxIllustration({ className, label }: IllustrationProps) {
  const [sky, violet, amber] = useGradientIds('sky', 'violet', 'amber');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 200 160" fill="none" className={cn('h-auto w-full', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={violet!} tone="violet" />
        <Gradient id={amber!} tone="amber" />
      </defs>
      <ellipse cx="100" cy="136" rx="62" ry="10" fill={`url(#${violet})`} opacity="0.12" />
      {/* box */}
      <path d="M52 76l48-20 48 20v44l-48 20-48-20V76Z" fill={`url(#${sky})`} opacity="0.16" />
      <path d="M52 76l48-20 48 20-48 20-48-20Z" fill={`url(#${sky})`} opacity="0.3" />
      <path d="M52 76l48-20 48 20v44l-48 20-48-20V76Z" stroke={`url(#${sky})`} strokeWidth="2" opacity="0.8" />
      <path d="M100 96v44" stroke={`url(#${sky})`} strokeWidth="1.5" opacity="0.5" />
      {/* open flaps */}
      <path d="M52 76l-16-10 48-20 16 10-48 20Z" fill={`url(#${violet})`} opacity="0.4" />
      <path d="M148 76l16-10-48-20-16 10 48 20Z" fill={`url(#${violet})`} opacity="0.3" />
      {/* drifting sparkles */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={100} y={40} size={7} fill={`url(#${amber})`} />
        <Sparkle x={70} y={30} size={4} fill={`url(#${violet})`} opacity={0.8} />
        <Sparkle x={132} y={26} size={5} fill={`url(#${sky})`} opacity={0.85} />
      </motion.g>
    </svg>
  );
}
