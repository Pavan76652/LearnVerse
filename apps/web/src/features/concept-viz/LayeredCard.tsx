import { useState } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ChevronDown, Circle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ConceptFrame } from './ConceptFrame';
import { CONCEPT_TONES, type ConceptItem } from './types';

export interface LayeredCardProps {
  title?: string;
  /** Layers from outermost (top) to innermost (bottom). */
  layers: ConceptItem[];
  /** Layer id expanded on first render. */
  defaultActiveId?: string;
  caption?: string;
  className?: string;
}

/**
 * Layered explanation — a stack of progressively indented layers. Click a
 * layer to expand its explanation; one layer is open at a time.
 */
export function LayeredCard({ title, layers, defaultActiveId, caption, className }: LayeredCardProps) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(defaultActiveId ?? null);

  return (
    <ConceptFrame eyebrow="Layered explanation" title={title} caption={caption} className={className}>
      <div className="space-y-1.5">
        {layers.map((layer, index) => {
          const tone = CONCEPT_TONES[layer.tone ?? 'primary'];
          const Icon = layer.icon ?? Circle;
          const active = activeId === layer.id;
          return (
            <motion.div
              key={layer.id}
              // Progressive indent gives the stack its funnel silhouette.
              style={{ marginInline: Math.min(index, 5) * 12 }}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.3, delay: index * 0.07, ease: [0.32, 0.72, 0, 1] }}
              className={cn(
                'overflow-hidden rounded-xl border bg-surface/90 shadow-sm transition-colors duration-200',
                active ? tone.border : 'border-border/60',
                active && tone.soft,
              )}
            >
              <button
                type="button"
                onClick={() => setActiveId((prev) => (prev === layer.id ? null : layer.id))}
                aria-expanded={active}
                className="lv-focus-ring flex w-full items-center gap-2.5 px-3 py-2.5 text-left"
              >
                <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', tone.chip)} aria-hidden>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <Text as="span" size="sm" className="min-w-0 flex-1 font-semibold text-foreground">
                  {layer.label}
                </Text>
                {layer.description ? (
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 shrink-0 text-foreground-muted transition-transform duration-200',
                      active && 'rotate-180',
                    )}
                    aria-hidden
                  />
                ) : null}
              </button>
              <AnimatePresence initial={false}>
                {active && layer.description ? (
                  <motion.div
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <Text size="sm" className="px-3 pb-3 pl-[3.1rem] leading-relaxed text-foreground-secondary">
                      {layer.description}
                    </Text>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </ConceptFrame>
  );
}
