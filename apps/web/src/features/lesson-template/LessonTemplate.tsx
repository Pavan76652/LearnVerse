import { useEffect, useMemo } from 'react';
import { cn } from '@learnverse/utils';
import { LessonHero, type LessonHeroData } from './LessonHero';
import { LessonProgressPanel } from './LessonProgressPanel';
import { LessonSection } from './LessonSection';
import { LessonTemplateChipBar, LessonTemplateRail, type LessonNavEntry } from './LessonTemplateNav';
import {
  SECTION_META,
  SECTION_ORDER,
  sectionDomId,
  type LessonNavId,
  type LessonTemplateSection,
} from './sections';
import { useLessonProgress } from './useLessonProgress';
import { useScrollSpy } from '../../hooks/useScrollSpy';

export interface LessonProgressConfig {
  /**
   * Stable key used for localStorage auto-save
   * (e.g. `${courseSlug}/${lessonSlug}`). Required to enable tracking.
   */
  lessonKey: string;
  /** Show the sticky progress panel. Defaults to true. */
  showPanel?: boolean;
}

export interface LessonTemplateProps {
  hero: LessonHeroData;
  /**
   * Course-provided sections. Order in the array does not matter — the
   * template always renders in the canonical teaching order and skips
   * slots that are not provided.
   */
  sections: LessonTemplateSection[];
  /**
   * Optional progress tracking. When provided, scroll position drives
   * overall %, completed sections, XP, and time remaining — auto-saved
   * to localStorage. No backend required.
   */
  progress?: LessonProgressConfig;
  /** Notified when the scroll spy lands on a new section. */
  onSectionChange?: (id: LessonNavId) => void;
  /** Notified whenever computed progress changes. */
  onProgressChange?: (pct: number) => void;
  className?: string;
}

/**
 * Lesson Layout Engine — the reusable template every course lesson renders
 * through. Provides the hero, canonical section ordering, sticky navigation
 * (rail on desktop, chip bar on mobile), scroll-spy progress, smooth section
 * transitions, and a capped reading width. Content is injected per course;
 * nothing here is subject-specific.
 */
export function LessonTemplate({
  hero,
  sections,
  progress,
  onSectionChange,
  onProgressChange,
  className,
}: LessonTemplateProps) {
  const ordered = useMemo(() => {
    const byId = new Map(sections.map((s) => [s.id, s]));
    return SECTION_ORDER.filter((id) => byId.has(id)).map((id) => byId.get(id)!);
  }, [sections]);

  const navEntries = useMemo<LessonNavEntry[]>(
    () => [
      { id: 'hero' as const, label: SECTION_META.hero.label },
      ...ordered.map((s) => ({ id: s.id, label: s.label ?? SECTION_META[s.id].label })),
    ],
    [ordered],
  );

  const sectionIds = useMemo(() => navEntries.map((e) => e.id), [navEntries]);
  const domIds = useMemo(() => sectionIds.map((id) => sectionDomId(id)), [sectionIds]);
  const activeDomId = useScrollSpy(domIds);
  const activeId = (navEntries.find((e) => sectionDomId(e.id) === activeDomId)?.id ??
    'hero') as LessonNavId;

  const progressEnabled = Boolean(progress?.lessonKey);
  const progressState = useLessonProgress({
    lessonKey: progress?.lessonKey ?? '',
    sectionIds,
    activeId,
    estimatedMinutes: hero.estimatedMinutes,
    xpReward: hero.xpReward,
    enabled: progressEnabled,
  });

  useEffect(() => {
    if (!progressEnabled) return;
    onProgressChange?.(progressState.overallPct);
  }, [progressEnabled, progressState.overallPct, onProgressChange]);

  useEffect(() => {
    onSectionChange?.(activeId);
  }, [activeId, onSectionChange]);

  const showPanel = progressEnabled && (progress?.showPanel ?? true);
  const labelMap = useMemo(() => {
    const map: Partial<Record<LessonNavId, string>> = {};
    for (const entry of navEntries) map[entry.id] = entry.label;
    return map;
  }, [navEntries]);

  const heroWithProgress: LessonHeroData = progressEnabled
    ? { ...hero, progressPct: progressState.overallPct }
    : hero;

  return (
    <div className={cn('mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10', className)}>
      <LessonTemplateChipBar entries={navEntries} activeId={activeId} onNavigate={onSectionChange} />

      <div className="flex items-start gap-8 pt-4 lg:pt-0 2xl:gap-12">
        <LessonTemplateRail entries={navEntries} activeId={activeId} onNavigate={onSectionChange} />

        <main className="mx-auto w-full min-w-0 max-w-3xl space-y-10 lg:space-y-12">
          <LessonHero hero={heroWithProgress} firstSectionId={ordered[0]?.id ?? null} />

          {showPanel ? (
            <LessonProgressPanel
              overallPct={progressState.overallPct}
              currentSection={progressState.currentSection}
              completedSections={progressState.completedSections}
              sectionIds={sectionIds}
              labels={labelMap}
              minutesRemaining={progressState.minutesRemaining}
              xpEarned={progressState.xpEarned}
              xpReward={hero.xpReward}
            />
          ) : null}

          {ordered.map((section, i) => (
            <LessonSection
              key={section.id}
              id={section.id}
              index={i + 1}
              label={section.label}
              description={section.description}
              bare={section.bare}
            >
              {section.content}
            </LessonSection>
          ))}
        </main>
      </div>
    </div>
  );
}
