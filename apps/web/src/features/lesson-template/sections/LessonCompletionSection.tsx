import { useEffect, useState } from 'react';
import { Button, Heading, Text } from '@learnverse/ui';
import { Link } from 'react-router-dom';
import { ArrowRight, PartyPopper, RotateCcw } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { XpRewardPanel } from '../XpRewardPanel';
import type { MasterLessonCompletionConfig } from '../types/master-lesson-document';

/** Lightweight confetti burst (CSS dots) — no gaming overload. */
function ConfettiBurst({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  if (!active || reduceMotion) return null;
  const bits = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {bits.map((i) => (
        <motion.span
          key={i}
          className="absolute top-[28%] rounded-sm"
          style={{
            left: `${4 + ((i * 3.4) % 92)}%`,
            width: 4 + (i % 3),
            height: 4 + (i % 4),
            background: i % 4 === 0 ? '#38bdf8' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#fbbf24' : '#a78bfa',
          }}
          initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{
            y: 140 + (i % 6) * 24,
            opacity: 0,
            rotate: 160 + i * 18,
            scale: 0.6,
          }}
          transition={{ duration: 1.15 + (i % 5) * 0.12, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

/** Lesson completion — XP animation, confetti, next / review actions. */
export function LessonCompletionSection({ config }: { config: MasterLessonCompletionConfig }) {
  const [claimed, setClaimed] = useState(false);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    if (!claimed) return;
    setBurst(true);
    const t = window.setTimeout(() => setBurst(false), 1500);
    return () => window.clearTimeout(t);
  }, [claimed]);

  return (
    <div className="relative space-y-4">
      <ConfettiBurst active={burst} />
      {config.title ? (
        <div className="text-center">
          <Heading level={2} className="tracking-tight">
            {config.title}
          </Heading>
        </div>
      ) : null}
      <XpRewardPanel
        xp={config.xpReward}
        coins={config.coins}
        claimed={claimed}
        onClaim={() => setClaimed(true)}
        message={config.message ?? 'You finished this lesson. Nice work.'}
        actions={
          <div className="flex flex-wrap items-center justify-center gap-2">
            {config.nextLessonHref ? (
              <Button asChild size="sm" className="gap-1">
                <Link to={config.nextLessonHref}>
                  {config.nextLessonLabel ?? 'Next lesson'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <Button type="button" size="sm" className="gap-1" disabled>
                <PartyPopper className="h-3.5 w-3.5" />
                {config.nextLessonLabel ?? 'Next lesson'}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() => {
                globalThis.document
                  ?.getElementById('lesson-section-hero')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {config.reviewLabel ?? 'Review lesson'}
            </Button>
          </div>
        }
      />
      {claimed ? (
        <Text size="sm" className="text-center text-foreground-muted">
          Progress saved for this session. Keep the momentum going.
        </Text>
      ) : null}
    </div>
  );
}
