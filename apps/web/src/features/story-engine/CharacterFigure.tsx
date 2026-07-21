import type { ReactElement } from 'react';
import { cn } from '@learnverse/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  DEFAULT_STORY_TONE,
  STORY_TONE_HEX,
  type CharacterArchetype,
  type CharacterEmotion,
  type StoryTone,
} from './types';

export interface CharacterFigureProps {
  archetype: CharacterArchetype;
  emotion?: CharacterEmotion;
  tone?: StoryTone;
  /** Rendered width in px. Height follows the 6:7 aspect ratio. */
  size?: number;
  /** Mirror the figure horizontally (e.g. characters facing each other). */
  flip?: boolean;
  className?: string;
}

/* Face geometry is shared: head center (60, 44), eyes at x=49/71, y=42. */

function Eyes({ emotion, robot }: { emotion: CharacterEmotion; robot?: boolean }) {
  const reduceMotion = useReducedMotion();
  const wide = emotion === 'surprised' || emotion === 'excited';
  const lookUp = emotion === 'thinking';
  const y = lookUp ? 39.5 : 42;
  const r = wide ? 4.6 : 3.4;

  return (
    <motion.g
      style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
      animate={reduceMotion ? undefined : { scaleY: [1, 1, 1, 0.08, 1, 1] }}
      transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.42, 0.46, 0.48, 0.52, 1] }}
    >
      {robot ? (
        <>
          <rect x={49 - 4} y={y - 3} width={8} height={wide ? 8 : 6} rx={2} fill="#0f172a" />
          <rect x={71 - 4} y={y - 3} width={8} height={wide ? 8 : 6} rx={2} fill="#0f172a" />
          <rect x={49 - 2} y={y - 1.5} width={3} height={3} rx={1} fill="#7dd3fc" />
          <rect x={71 - 2} y={y - 1.5} width={3} height={3} rx={1} fill="#7dd3fc" />
        </>
      ) : (
        <>
          <circle cx={49} cy={y} r={r} fill="#0f172a" />
          <circle cx={71} cy={y} r={r} fill="#0f172a" />
          <circle cx={49 + 1.2} cy={y - 1.2} r={1.1} fill="#fff" />
          <circle cx={71 + 1.2} cy={y - 1.2} r={1.1} fill="#fff" />
        </>
      )}
    </motion.g>
  );
}

function Brows({ emotion }: { emotion: CharacterEmotion }) {
  const stroke = { stroke: '#0f172a', strokeWidth: 2.2, strokeLinecap: 'round' as const, fill: 'none' };
  switch (emotion) {
    case 'thinking':
      return (
        <g {...stroke}>
          <path d="M43 33 l12 -2" />
          <path d="M65 31 l12 2" />
        </g>
      );
    case 'confused':
      return (
        <g {...stroke}>
          <path d="M43 32 q6 -4 12 0" />
          <path d="M65 34 l12 -3" />
        </g>
      );
    case 'surprised':
      return (
        <g {...stroke}>
          <path d="M43 30 q6 -4 12 0" />
          <path d="M65 30 q6 -4 12 0" />
        </g>
      );
    case 'sad':
      return (
        <g {...stroke}>
          <path d="M43 33 l12 3" />
          <path d="M77 33 l-12 3" />
        </g>
      );
    default:
      return null;
  }
}

function Mouth({ emotion }: { emotion: CharacterEmotion }) {
  const stroke = { stroke: '#0f172a', strokeWidth: 2.4, strokeLinecap: 'round' as const, fill: 'none' };
  switch (emotion) {
    case 'happy':
      return <path d="M50 55 q10 10 20 0" {...stroke} />;
    case 'excited':
      return <path d="M49 54 q11 14 22 0 z" fill="#0f172a" stroke="none" />;
    case 'thinking':
      return <path d="M54 58 h10" {...stroke} />;
    case 'confused':
      return <path d="M50 58 q5 4 10 0 q5 -4 10 0" {...stroke} />;
    case 'surprised':
      return <ellipse cx={60} cy={58} rx={4.5} ry={5.5} fill="#0f172a" />;
    case 'sad':
      return <path d="M50 61 q10 -9 20 0" {...stroke} />;
    default:
      return <path d="M52 57 h16" {...stroke} />;
  }
}

/** Emotion-keyed face that cross-fades between expressions. */
function Face({ emotion, robot }: { emotion: CharacterEmotion; robot?: boolean }) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.g
        key={emotion}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <Brows emotion={emotion} />
        <Eyes emotion={emotion} robot={robot} />
        <Mouth emotion={emotion} />
      </motion.g>
    </AnimatePresence>
  );
}

function MentorArt({ tone, emotion }: { tone: StoryTone; emotion: CharacterEmotion }) {
  const c = STORY_TONE_HEX[tone];
  return (
    <>
      {/* Body / robe */}
      <path d="M30 138 q0 -46 30 -46 q30 0 30 46 z" fill={c.primary} />
      <path d="M52 96 h16 v14 q-8 6 -16 0 z" fill={c.soft} />
      {/* Head */}
      <circle cx={60} cy={44} r={30} fill="#fde7d3" />
      {/* Hair + beard */}
      <path d="M30 44 a30 30 0 0 1 60 0 l-4 -2 q-26 -16 -52 0 z" fill="#94a3b8" />
      <path d="M40 60 q20 22 40 0 q-4 20 -20 20 q-16 0 -20 -20 z" fill="#cbd5e1" opacity={0.9} />
      {/* Glasses */}
      <g stroke={c.deep} strokeWidth={2.4} fill="none">
        <circle cx={49} cy={42} r={8.5} />
        <circle cx={71} cy={42} r={8.5} />
        <path d="M57.5 42 h5" />
      </g>
      <Face emotion={emotion} />
    </>
  );
}

function StudentArt({ tone, emotion }: { tone: StoryTone; emotion: CharacterEmotion }) {
  const c = STORY_TONE_HEX[tone];
  return (
    <>
      {/* Body / hoodie */}
      <path d="M32 138 q0 -44 28 -44 q28 0 28 44 z" fill={c.primary} />
      <path d="M46 100 q14 10 28 0 l0 8 q-14 8 -28 0 z" fill={c.deep} />
      {/* Head */}
      <circle cx={60} cy={44} r={29} fill="#fde7d3" />
      {/* Cap */}
      <path d="M31 40 a29 29 0 0 1 58 0 z" fill={c.deep} />
      <path d="M84 38 q14 -2 16 6 q-8 4 -18 1 z" fill={c.deep} />
      <circle cx={60} cy={18} r={4} fill={c.soft} />
      <Face emotion={emotion} />
    </>
  );
}

function RobotArt({ tone, emotion }: { tone: StoryTone; emotion: CharacterEmotion }) {
  const c = STORY_TONE_HEX[tone];
  return (
    <>
      {/* Antenna */}
      <line x1={60} y1={14} x2={60} y2={4} stroke="#94a3b8" strokeWidth={3} strokeLinecap="round" />
      <circle cx={60} cy={4} r={4} fill={c.primary} />
      {/* Head */}
      <rect x={30} y={14} width={60} height={58} rx={14} fill="#e2e8f0" />
      <rect x={30} y={14} width={60} height={58} rx={14} fill="none" stroke="#94a3b8" strokeWidth={2} />
      {/* Ears */}
      <rect x={22} y={36} width={8} height={16} rx={3} fill={c.primary} />
      <rect x={90} y={36} width={8} height={16} rx={3} fill={c.primary} />
      {/* Body */}
      <rect x={36} y={80} width={48} height={58} rx={12} fill="#cbd5e1" />
      <rect x={46} y={92} width={28} height={18} rx={5} fill={c.soft} />
      <circle cx={60} cy={124} r={5} fill={c.primary} />
      <Face emotion={emotion} robot />
    </>
  );
}

function AnimalArt({ tone, emotion }: { tone: StoryTone; emotion: CharacterEmotion }) {
  const c = STORY_TONE_HEX[tone];
  return (
    <>
      {/* Tail */}
      <path d="M94 120 q22 -6 18 -28 q14 22 -8 36 z" fill={c.primary} />
      {/* Body */}
      <ellipse cx={60} cy={112} rx={30} ry={27} fill={c.primary} />
      <ellipse cx={60} cy={120} rx={16} ry={14} fill={c.soft} />
      {/* Ears */}
      <path d="M32 30 l10 -20 l12 16 z" fill={c.primary} />
      <path d="M88 30 l-10 -20 l-12 16 z" fill={c.primary} />
      <path d="M37 27 l6 -11 l7 9 z" fill={c.soft} />
      <path d="M83 27 l-6 -11 l-7 9 z" fill={c.soft} />
      {/* Head */}
      <circle cx={60} cy={46} r={28} fill={c.primary} />
      <ellipse cx={60} cy={56} rx={15} ry={11} fill={c.soft} />
      {/* Nose */}
      <path d="M56 49 h8 l-4 5 z" fill="#0f172a" />
      <Face emotion={emotion} />
    </>
  );
}

function NarratorArt({ tone, emotion }: { tone: StoryTone; emotion: CharacterEmotion }) {
  const c = STORY_TONE_HEX[tone];
  return (
    <>
      {/* Cloak */}
      <path d="M26 138 q0 -50 34 -50 q34 0 34 50 z" fill={c.deep} />
      {/* Open book */}
      <path d="M38 112 q11 -7 22 0 q11 -7 22 0 l0 16 q-11 -6 -22 0 q-11 -6 -22 0 z" fill="#f8fafc" />
      <path d="M60 112 v16" stroke="#94a3b8" strokeWidth={1.6} />
      {/* Head + hood */}
      <circle cx={60} cy={46} r={27} fill="#fde7d3" />
      <path d="M28 52 a32 32 0 0 1 64 0 l-7 -3 a26 26 0 0 0 -50 0 z" fill={c.deep} />
      {/* Quill */}
      <path d="M90 86 q12 -14 6 -26 q-2 14 -12 22 z" fill={c.primary} />
      <Face emotion={emotion} />
    </>
  );
}

const ARCHETYPE_ART: Record<
  CharacterArchetype,
  (props: { tone: StoryTone; emotion: CharacterEmotion }) => ReactElement
> = {
  mentor: MentorArt,
  student: StudentArt,
  robot: RobotArt,
  animal: AnimalArt,
  narrator: NarratorArt,
};

/**
 * Inline SVG character: one of five archetypes with an emotion-driven face
 * (cross-fading expressions, periodic blink). Pure visual — pair with
 * AnimatedCharacter for entrance/idle/exit motion and bubbles.
 */
export function CharacterFigure({
  archetype,
  emotion = 'neutral',
  tone = DEFAULT_STORY_TONE,
  size = 120,
  flip = false,
  className,
}: CharacterFigureProps) {
  const Art = ARCHETYPE_ART[archetype];
  return (
    <svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 7) / 6}
      className={cn(flip && '-scale-x-100', className)}
      aria-hidden
      focusable="false"
    >
      <Art tone={tone} emotion={emotion} />
    </svg>
  );
}
