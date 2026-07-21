import { useMemo } from 'react';
import { LessonTemplate } from './LessonTemplate';
import { LearningObjectives } from './LearningObjectives';
import { StoryModeSection } from './sections/StoryModeSection';
import { ConceptExplanationSection } from './sections/ConceptExplanationSection';
import { VisualLearningSection } from './sections/VisualLearningSection';
import { InteractiveDemoSection } from './sections/InteractiveDemoSection';
import { PlaygroundSection } from './sections/PlaygroundSection';
import { PracticeChallengeSection } from './sections/PracticeChallengeSection';
import { QuizSection } from './sections/QuizSection';
import { SummarySection } from './sections/SummarySection';
import { LessonCompletionSection } from './sections/LessonCompletionSection';
import { LessonAiAssistant } from './sections/LessonAiAssistant';
import type { LessonTemplateSection } from './sections';
import type { MasterLessonDocument } from './types/master-lesson-document';
import type { LessonHeroData } from './LessonHero';

export interface MasterLessonTemplateProps {
  /** CMS / API lesson document — fully data-driven. */
  document: MasterLessonDocument;
  className?: string;
  onSectionChange?: (id: string) => void;
  onProgressChange?: (pct: number) => void;
}

/**
 * Master Lesson Template — the reusable learning experience every future
 * course lesson should render through. Maps a MasterLessonDocument into the
 * Lesson Layout Engine (hero + ordered sections + nav + progress + AI assist).
 *
 * No course-specific or language-specific content lives here.
 */
export function MasterLessonTemplate({
  document: doc,
  className,
  onSectionChange,
  onProgressChange,
}: MasterLessonTemplateProps) {
  const hero: LessonHeroData = useMemo(
    () => ({
      eyebrow: doc.hero.eyebrow,
      title: doc.hero.title,
      subtitle: doc.hero.subtitle,
      difficulty: doc.hero.difficulty,
      estimatedMinutes: doc.hero.estimatedMinutes,
      xpReward: doc.hero.xpReward,
      objectives: doc.hero.objectives,
      ctaLabel: doc.hero.ctaLabel ?? 'Continue',
      illustration: doc.hero.illustrationUrl ? (
        <img
          src={doc.hero.illustrationUrl}
          alt={doc.hero.illustrationAlt ?? ''}
          className="h-full w-full object-contain"
        />
      ) : (
        <div
          aria-hidden
          className="relative flex h-full min-h-[160px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500/25 via-violet-500/10 to-emerald-500/20"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(56,189,248,0.35),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(52,211,153,0.28),transparent_50%)]" />
          <svg viewBox="0 0 160 120" className="relative h-28 w-36 text-sky-600/70" fill="none">
            <rect x="18" y="28" width="52" height="36" rx="10" className="fill-sky-500/25 stroke-sky-500/50" strokeWidth="2" />
            <rect x="84" y="18" width="52" height="36" rx="10" className="fill-emerald-500/20 stroke-emerald-500/45" strokeWidth="2" />
            <rect x="52" y="66" width="56" height="36" rx="10" className="fill-violet-500/20 stroke-violet-500/45" strokeWidth="2" />
            <path d="M44 46v20M110 36v30M80 54v12" className="stroke-current" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          </svg>
        </div>
      ),
    }),
    [doc.hero],
  );

  const sections = useMemo(() => {
    const list: LessonTemplateSection[] = [];

    if (doc.objectives) {
      list.push({
        id: 'objectives',
        bare: true,
        description: 'What you will learn and what you need first.',
        content: (
          <LearningObjectives
            objectives={doc.objectives.objectives}
            skills={doc.objectives.skills}
            prerequisites={doc.objectives.prerequisites}
            expectedOutcome={doc.objectives.expectedOutcome}
            difficulty={doc.objectives.difficulty ?? doc.hero.difficulty}
            estimatedMinutes={doc.objectives.estimatedMinutes ?? doc.hero.estimatedMinutes}
            title={doc.objectives.title}
          />
        ),
      });
    }

    if (doc.story) {
      list.push({
        id: 'story',
        description: 'Learn through scenes — not walls of text.',
        content: <StoryModeSection config={doc.story} />,
      });
    }

    if (doc.concept) {
      list.push({
        id: 'concept',
        description: 'Short cards. Clear ideas.',
        content: <ConceptExplanationSection config={doc.concept} />,
      });
    }

    if (doc.visual) {
      list.push({
        id: 'visual',
        description: 'One visualization at a time.',
        content: <VisualLearningSection config={doc.visual} />,
      });
    }

    if (doc.demo) {
      list.push({
        id: 'demo',
        description: 'Click through the demonstration.',
        content: <InteractiveDemoSection config={doc.demo} />,
      });
    }

    if (doc.playground) {
      list.push({
        id: 'playground',
        bare: true,
        description: 'Write, run, reset.',
        content: <PlaygroundSection config={doc.playground} />,
      });
    }

    if (doc.practice) {
      list.push({
        id: 'practice',
        description: 'Apply what you learned.',
        content: <PracticeChallengeSection config={doc.practice} />,
      });
    }

    if (doc.quiz) {
      list.push({
        id: 'quiz',
        description: 'Check your understanding.',
        content: <QuizSection config={doc.quiz} />,
      });
    }

    if (doc.summary) {
      list.push({
        id: 'summary',
        description: 'Capture the essentials.',
        content: <SummarySection config={doc.summary} />,
      });
    }

    if (doc.completion) {
      list.push({
        id: 'completion',
        bare: true,
        description: 'Claim your reward and continue.',
        content: <LessonCompletionSection config={doc.completion} />,
      });
    }

    return list;
  }, [doc]);

  return (
    <>
      <LessonTemplate
        hero={hero}
        sections={sections}
        progress={{ lessonKey: doc.progressKey, showPanel: true }}
        onSectionChange={onSectionChange}
        onProgressChange={onProgressChange}
        className={className}
      />
      <LessonAiAssistant config={doc.aiAssistant} />
    </>
  );
}
