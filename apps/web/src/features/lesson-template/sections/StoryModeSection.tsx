import { useEffect, useState } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { MasterLessonStoryConfig } from '../types/master-lesson-document';

/** Scene-based story mode — narration + dialogue, not long paragraphs. */
export function StoryModeSection({ config }: { config: MasterLessonStoryConfig }) {
  const reduceMotion = useReducedMotion();
  const scenes = config.scenes;
  const [index, setIndex] = useState(0);
  const scene = scenes[index];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setIndex((v) => Math.min(scenes.length - 1, v + 1));
      if (event.key === 'ArrowLeft') setIndex((v) => Math.max(0, v - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scenes.length]);

  if (!scene || scenes.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No story scenes configured.
      </Text>
    );
  }

  const go = (next: number) => setIndex(Math.max(0, Math.min(scenes.length - 1, next)));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
          {config.title ?? 'Story mode'}
        </Text>
        <Badge variant="outline" className="tabular-nums">
          {index + 1} / {scenes.length}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Story scenes">
        {scenes.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={s.label ?? s.title}
            onClick={() => go(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? 'w-8 bg-sky-500' : 'w-3 bg-border hover:bg-foreground-muted/40'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={scene.id}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.28 }}
          className="overflow-hidden rounded-2xl border border-border/60 bg-surface/80 shadow-sm backdrop-blur-xl"
        >
          {scene.illustrationUrl ? (
            <div className="aspect-[16/9] max-h-56 w-full overflow-hidden bg-gradient-to-br from-sky-500/10 via-slate-500/5 to-transparent">
              <img
                src={scene.illustrationUrl}
                alt={scene.illustrationAlt ?? scene.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden
              className="relative flex aspect-[16/9] max-h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15"
            >
              <motion.div
                className="absolute h-40 w-40 rounded-full bg-sky-400/20 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, 18, 0], y: [0, -10, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="relative text-center">
                <Text size="caption" className="font-semibold uppercase tracking-[0.2em] text-sky-700/70 dark:text-sky-300/70">
                  Scene
                </Text>
                <Text className="mt-1 text-4xl font-light tracking-tight text-sky-700/50 dark:text-sky-300/40">
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </div>
            </div>
          )}

          <div className="space-y-4 p-5 sm:p-6">
            <div>
              {scene.label ? (
                <Text size="caption" className="mb-1 font-medium text-sky-600">
                  {scene.label}
                </Text>
              ) : null}
              <Text className="text-lg font-semibold tracking-tight text-foreground">{scene.title}</Text>
            </div>

            {scene.narration ? (
              <Text size="sm" className="leading-relaxed text-foreground-secondary italic">
                {scene.narration}
              </Text>
            ) : null}

            {scene.dialogue && scene.dialogue.length > 0 ? (
              <ul className="space-y-2.5">
                {scene.dialogue.map((line, i) => {
                  const isLearner = /you|learner|student/i.test(line.speaker);
                  return (
                    <li
                      key={`${scene.id}-d-${i}`}
                      className={`flex ${isLearner ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 sm:max-w-[80%] ${
                          isLearner
                            ? 'rounded-br-md border border-emerald-500/25 bg-emerald-500/[0.08]'
                            : 'rounded-bl-md border border-sky-500/25 bg-sky-500/[0.08]'
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                              isLearner ? 'bg-emerald-500' : 'bg-sky-500'
                            }`}
                            aria-hidden
                          >
                            {line.speaker.slice(0, 1).toUpperCase()}
                          </span>
                          <Text size="caption" className="font-semibold text-foreground">
                            {line.speaker}
                          </Text>
                        </div>
                        <Text size="sm" className="text-foreground-secondary">
                          {line.line}
                        </Text>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={index >= scenes.length - 1}
          onClick={() => go(index + 1)}
          className="gap-1"
        >
          Next scene
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
