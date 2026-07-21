import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Deterministic pseudo-random for stable particle positions across renders. */
function seeded(seed: number, salt: number) {
  const x = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Large blurred gradient orb that drifts very slowly. Transform/opacity only. */
function GlowOrb({
  className,
  drift,
  duration,
  delay = 0,
}: {
  className: string;
  drift: number;
  duration: number;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl ${className}`}
      animate={
        reduceMotion
          ? undefined
          : {
              x: [0, drift, -drift * 0.5, 0],
              y: [0, -drift * 0.6, drift * 0.4, 0],
              scale: [1, 1.08, 0.96, 1],
            }
      }
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

/** Sparse, slow ambient particles across the whole page. */
function AmbientParticles({ count = 10 }: { count?: number }) {
  const reduceMotion = useReducedMotion();
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = i + 40;
        return {
          id: i,
          left: seeded(seed, 1) * 100,
          top: seeded(seed, 2) * 100,
          size: 2 + seeded(seed, 3) * 3,
          duration: 12 + seeded(seed, 4) * 14,
          delay: seeded(seed, 5) * 8,
          drift: 14 + seeded(seed, 6) * 24,
          tone: seeded(seed, 7),
        };
      }),
    [count],
  );

  if (reduceMotion) return null;

  return (
    <div className="absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className={`absolute rounded-full ${
            p.tone > 0.66 ? 'bg-sky-400/30' : p.tone > 0.33 ? 'bg-emerald-400/25' : 'bg-violet-400/25'
          }`}
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
          animate={{
            y: [0, -p.drift, 0],
            x: [0, p.drift / 4, 0],
            opacity: [0.08, 0.4, 0.08],
          }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/**
 * Ambient dashboard backdrop — slow gradient orbs, a soft light beam, sparse
 * particles, and a frosted veil. Sits behind the glass cards (which pick up
 * the color through their backdrop blur) without touching readability:
 * every layer stays under ~15% opacity and animates transform/opacity only.
 */
export function DashboardBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Animated gradient orbs */}
      <GlowOrb
        className="-top-32 left-[8%] h-[26rem] w-[26rem] bg-gradient-to-br from-primary/15 to-sky-400/10"
        drift={40}
        duration={30}
      />
      <GlowOrb
        className="right-[4%] top-[18%] h-[22rem] w-[22rem] bg-gradient-to-br from-violet-500/12 to-fuchsia-400/8"
        drift={34}
        duration={38}
        delay={4}
      />
      <GlowOrb
        className="left-[10%] top-[55%] h-[22rem] w-[22rem] bg-gradient-to-tr from-emerald-400/10 to-sky-400/8"
        drift={30}
        duration={34}
        delay={8}
      />
      <GlowOrb
        className="bottom-[-8%] right-[20%] h-[24rem] w-[24rem] bg-gradient-to-tr from-sky-400/10 to-violet-400/8"
        drift={28}
        duration={36}
        delay={12}
      />

      {/* Soft diagonal light beam */}
      <motion.div
        className="absolute -top-24 left-1/3 h-[120vh] w-40 rotate-[24deg] bg-gradient-to-b from-transparent via-primary/[0.05] to-transparent blur-2xl"
        animate={reduceMotion ? undefined : { x: [-30, 30, -30], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Translucent veil mutes the orbs so text contrast never drops */}
      <div className="absolute inset-0 bg-background/25" />

      {/* Floating particles above the veil so they stay crisp */}
      <AmbientParticles />

      {/* Gentle vignette toward the bottom so long content stays readable */}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background/50 to-transparent" />
    </div>
  );
}
