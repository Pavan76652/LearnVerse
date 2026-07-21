import { Text } from '@learnverse/ui';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Code2,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type {
  ConceptCardConfig,
  ConceptCardTone,
  MasterLessonConceptConfig,
} from '../types/master-lesson-document';

const TONE_STYLES: Record<ConceptCardTone, string> = {
  default: 'border-border/60 bg-surface/80',
  tip: 'border-emerald-500/25 bg-emerald-500/[0.06]',
  note: 'border-sky-500/25 bg-sky-500/[0.06]',
  warning: 'border-amber-500/30 bg-amber-500/[0.07]',
  example: 'border-indigo-500/25 bg-indigo-500/[0.06]',
};

const TONE_LABEL: Partial<Record<ConceptCardTone, string>> = {
  tip: 'Tip',
  note: 'Note',
  warning: 'Warning',
  example: 'Example',
};

function CardIcon({ icon, tone }: { icon?: ConceptCardConfig['icon']; tone: ConceptCardTone }) {
  const cls =
    tone === 'warning'
      ? 'text-amber-600'
      : tone === 'tip'
        ? 'text-emerald-600'
        : tone === 'example'
          ? 'text-indigo-600'
          : 'text-sky-600';
  const Icon =
    icon === 'alert'
      ? AlertTriangle
      : icon === 'book'
        ? BookOpen
        : icon === 'code'
          ? Code2
          : icon === 'check'
            ? CheckCircle2
            : icon === 'sparkles'
              ? Sparkles
              : Lightbulb;
  return <Icon className={`h-4 w-4 ${cls}`} aria-hidden />;
}

/** Short concept cards — tips, notes, warnings, examples. No long paragraphs. */
export function ConceptExplanationSection({ config }: { config: MasterLessonConceptConfig }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-4">
      {config.title ? (
        <Text className="font-semibold tracking-tight text-foreground">{config.title}</Text>
      ) : null}
      {config.intro ? (
        <Text size="sm" className="leading-relaxed text-foreground-secondary">
          {config.intro}
        </Text>
      ) : null}

      <ul className="grid gap-3 sm:grid-cols-2">
        {config.cards.map((card, i) => {
          const tone = card.tone ?? 'default';
          return (
            <motion.li
              key={card.id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-24px' }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className={`rounded-2xl border p-4 shadow-sm backdrop-blur-xl ${TONE_STYLES[tone]}`}
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-background/70">
                  <CardIcon icon={card.icon} tone={tone} />
                </span>
                <div className="min-w-0">
                  {TONE_LABEL[tone] ? (
                    <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
                      {TONE_LABEL[tone]}
                    </Text>
                  ) : null}
                  <Text className="font-semibold tracking-tight text-foreground">{card.title}</Text>
                </div>
              </div>
              <Text size="sm" className="leading-relaxed text-foreground-secondary">
                {card.body}
              </Text>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
