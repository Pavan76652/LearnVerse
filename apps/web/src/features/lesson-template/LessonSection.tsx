import type { ReactNode } from 'react';
import { Heading, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Slide } from '../../lib/motion';
import { SECTION_META, sectionDomId, type LessonSectionId } from './sections';

export interface LessonSectionProps {
  id: LessonSectionId;
  /** 1-based position shown in the section eyebrow ("03"). */
  index: number;
  label?: string;
  description?: string;
  /** Skip the glass panel for full-bleed content (editors, embeds). */
  bare?: boolean;
  children: ReactNode;
}

/**
 * One template section: anchored, scroll-margin aware, revealed on scroll,
 * with a consistent numbered eyebrow header and glass body.
 */
export function LessonSection({
  id,
  index,
  label,
  description,
  bare = false,
  children,
}: LessonSectionProps) {
  const meta = SECTION_META[id];
  const Icon = meta.icon;
  const title = label ?? meta.label;

  return (
    <section
      id={sectionDomId(id)}
      aria-label={title}
      className="scroll-mt-28"
      data-lesson-section={id}
    >
      <Slide inView distance={22} className="space-y-4">
        <header className="flex items-center gap-3">
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl',
              meta.tint,
              meta.accent,
            )}
            aria-hidden
          >
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <Text
              size="caption"
              className="font-semibold uppercase tracking-wider text-foreground-muted"
            >
              Section {String(index).padStart(2, '0')}
            </Text>
            <Heading level={2} className="leading-tight">
              {title}
            </Heading>
            {description ? (
              <Text size="sm" className="mt-0.5 text-foreground-secondary">
                {description}
              </Text>
            ) : null}
          </div>
        </header>

        {bare ? (
          <div>{children}</div>
        ) : (
          <div className="rounded-3xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl sm:p-6">
            {children}
          </div>
        )}
      </Slide>
    </section>
  );
}
