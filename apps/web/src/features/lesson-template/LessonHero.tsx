import type { ReactNode } from 'react';
import { Badge, Button, Heading, ProgressBar, Text } from '@learnverse/ui';
import { ArrowDown, Check, Clock3, Gauge, Sparkles, Target, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { DURATION, EASE_OUT_EXPO } from '@learnverse/ui';
import { Floating, Pressable } from '../../lib/motion';
import { scrollToLessonSection, sectionDomId, type LessonNavId } from './sections';

export interface LessonHeroData {
  /** Eyebrow above the title, e.g. course or module name. */
  eyebrow?: string;
  title: string;
  /** Short description under the title. */
  subtitle?: string;
  difficulty?: string;
  /** Estimated reading/completion time in minutes. */
  estimatedMinutes?: number;
  xpReward?: number;
  /** "What you'll learn" bullets — keep to 2–4 short outcomes. */
  objectives?: string[];
  /** 0–100 lesson completion; renders the hero progress bar when provided. */
  progressPct?: number;
  /** Course-supplied artwork (SVG illustration, image, ...). */
  illustration?: ReactNode;
  /** CTA label. Defaults to "Start lesson". */
  ctaLabel?: string;
}

const contentVariants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 + i * 0.08, duration: DURATION.slow, ease: EASE_OUT_EXPO },
  }),
};

/** Slow-drifting aurora orb for the hero background. Transform/opacity only. */
function AuroraOrb({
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
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      animate={
        reduceMotion
          ? undefined
          : {
              x: [0, drift, -drift * 0.4, 0],
              y: [0, -drift * 0.5, drift * 0.3, 0],
              scale: [1, 1.12, 0.95, 1],
            }
      }
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

/** A few slow sparkles so the hero feels alive without being busy. */
function HeroSparkles() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;
  const sparkles = [
    { left: '12%', top: '18%', size: 4, duration: 9, delay: 0 },
    { left: '78%', top: '12%', size: 3, duration: 11, delay: 2 },
    { left: '64%', top: '72%', size: 5, duration: 10, delay: 4 },
    { left: '30%', top: '80%', size: 3, duration: 12, delay: 1 },
    { left: '90%', top: '55%', size: 4, duration: 9, delay: 3 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {sparkles.map((s, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-primary/50"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          animate={{ y: [0, -14, 0], opacity: [0.1, 0.55, 0.1], scale: [1, 1.4, 1] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/**
 * Cinematic lesson hero: animated aurora background, lesson identity, meta
 * badges, learning objectives, an illustration stage, and a CTA that jumps
 * to the first content section. Fully data-driven — reusable by any course.
 */
export function LessonHero({
  hero,
  firstSectionId,
}: {
  hero: LessonHeroData;
  firstSectionId: LessonNavId | null;
}) {
  const reduceMotion = useReducedMotion();
  const objectives = hero.objectives?.filter(Boolean) ?? [];

  return (
    <section
      id={sectionDomId('hero')}
      aria-label={hero.title}
      className="scroll-mt-28 relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-sky-500/10 via-surface/80 to-emerald-500/10 shadow-sm backdrop-blur-xl"
    >
      {/* Animated background: gradient sweep + drifting aurora orbs + sparkles */}
      <div aria-hidden className="lv-gradient-animated absolute inset-0 opacity-[0.05]" />
      <AuroraOrb
        className="-right-14 -top-14 h-48 w-48 bg-primary/20"
        drift={26}
        duration={16}
      />
      <AuroraOrb
        className="-bottom-16 left-1/4 h-44 w-44 bg-violet-400/15"
        drift={22}
        duration={20}
        delay={3}
      />
      <AuroraOrb
        className="right-1/3 top-1/2 h-32 w-32 bg-sky-400/10"
        drift={18}
        duration={18}
        delay={6}
      />
      <HeroSparkles />

      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0 space-y-4">
          {hero.eyebrow ? (
            <motion.div custom={0} initial="hidden" animate="show" variants={contentVariants}>
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" aria-hidden /> {hero.eyebrow}
              </Badge>
            </motion.div>
          ) : null}

          <motion.div custom={1} initial="hidden" animate="show" variants={contentVariants}>
            <Heading level={1} className="text-balance tracking-tight">
              {hero.title}
            </Heading>
          </motion.div>

          {hero.subtitle ? (
            <motion.div custom={2} initial="hidden" animate="show" variants={contentVariants}>
              <Text className="max-w-2xl text-foreground-secondary">{hero.subtitle}</Text>
            </motion.div>
          ) : null}

          <motion.div
            custom={3}
            initial="hidden"
            animate="show"
            variants={contentVariants}
            className="flex flex-wrap items-center gap-2"
          >
            {hero.difficulty ? (
              <Badge variant="outline" className="gap-1 capitalize">
                <Gauge className="h-3 w-3 text-sky-500" aria-hidden /> {hero.difficulty}
              </Badge>
            ) : null}
            {hero.estimatedMinutes != null ? (
              <Badge variant="outline" className="gap-1">
                <Clock3 className="h-3 w-3 text-emerald-500" aria-hidden /> {hero.estimatedMinutes}{' '}
                min read
              </Badge>
            ) : null}
            {hero.xpReward != null ? (
              <Badge variant="outline" className="gap-1">
                <Zap className="h-3 w-3 text-amber-500" aria-hidden /> +{hero.xpReward} XP
              </Badge>
            ) : null}
          </motion.div>

          {objectives.length > 0 ? (
            <motion.div
              custom={4}
              initial="hidden"
              animate="show"
              variants={contentVariants}
              className="rounded-2xl border border-border/60 bg-background/40 p-4"
            >
              <div className="flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-primary" aria-hidden />
                <Text
                  size="caption"
                  className="font-semibold uppercase tracking-wider text-foreground-muted"
                >
                  What you&apos;ll learn
                </Text>
              </div>
              <ul className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {objectives.map((objective, i) => (
                  <motion.li
                    key={objective}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.5 + i * 0.1,
                      duration: DURATION.normal,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="flex items-start gap-2"
                  >
                    <motion.span
                      initial={reduceMotion ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        delay: 0.55 + i * 0.1,
                        type: 'spring',
                        stiffness: 380,
                        damping: 18,
                      }}
                      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success"
                      aria-hidden
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </motion.span>
                    <Text size="sm" className="text-foreground-secondary">
                      {objective}
                    </Text>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ) : null}

          {hero.progressPct != null ? (
            <motion.div
              custom={5}
              initial="hidden"
              animate="show"
              variants={contentVariants}
              className="max-w-md"
            >
              <ProgressBar
                value={Math.max(0, Math.min(100, hero.progressPct))}
                label="Lesson progress"
                showValue
              />
            </motion.div>
          ) : null}

          {firstSectionId ? (
            <motion.div
              custom={6}
              initial="hidden"
              animate="show"
              variants={contentVariants}
              className="pt-1"
            >
              <Pressable className="inline-flex">
                <Button
                  onClick={() => scrollToLessonSection(firstSectionId, !reduceMotion)}
                  className="group gap-1.5"
                >
                  {hero.ctaLabel ?? 'Start lesson'}
                  <motion.span
                    aria-hidden
                    animate={reduceMotion ? undefined : { y: [0, 3, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </motion.span>
                </Button>
              </Pressable>
            </motion.div>
          ) : null}
        </div>

        {/* Illustration stage: glow pedestal + orbit ring + floating artwork */}
        {hero.illustration ? (
          <motion.div
            aria-hidden
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE_OUT_EXPO }}
            className="relative hidden w-60 shrink-0 md:block lg:w-72"
          >
            <div className="absolute left-1/2 top-1/2 h-4/5 w-4/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-primary/20 to-violet-500/15 blur-2xl" />
            <motion.div
              className="absolute left-1/2 top-1/2 h-[105%] w-[105%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/20"
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            />
            <Floating distance={8} period={5} className="relative">
              {hero.illustration}
            </Floating>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
