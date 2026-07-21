import {
  SECTION_REGISTRY,
  type LessonSectionType,
} from '@learnverse/content-engine';
import { Button, Text, cn } from '@learnverse/ui';
import {
  BookOpen,
  Boxes,
  Clock3,
  GitBranch,
  Image,
  LayoutGrid,
  Network,
  PlaySquare,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  CircleHelp,
  type LucideIcon,
} from 'lucide-react';
import { memo } from 'react';

/** Section types exposed by the reusable admin Section Builder. */
export const SECTION_BUILDER_TYPES: readonly LessonSectionType[] = [
  'hero',
  'story',
  'image',
  'flowchart',
  'timeline',
  'mind_map',
  'playground',
  'practice',
  'quiz',
  'summary',
  'xp_reward',
];

const ICONS: Record<LessonSectionType, LucideIcon> = {
  hero: Sparkles,
  story: BookOpen,
  image: Image,
  visual: LayoutGrid,
  flowchart: GitBranch,
  mind_map: Network,
  timeline: Clock3,
  interactive_demo: Boxes,
  playground: Terminal,
  practice: Target,
  quiz: CircleHelp,
  summary: PlaySquare,
  xp_reward: Trophy,
};

export const SectionPalette = memo(function SectionPalette({
  existingTypes,
  busy,
  onAdd,
}: {
  existingTypes: LessonSectionType[];
  busy?: boolean;
  onAdd: (type: LessonSectionType) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <Text className="font-semibold">Add a section</Text>
        <Text size="caption" className="mt-0.5 text-foreground-muted">
          Compose the lesson from reusable learning sections.
        </Text>
      </div>
      <div className="grid gap-1.5">
        {SECTION_BUILDER_TYPES.map((type) => {
          const definition = SECTION_REGISTRY[type];
          const Icon = ICONS[type];
          const disabled = busy || (definition.unique && existingTypes.includes(type));
          return (
            <Button
              key={type}
              type="button"
              variant="ghost"
              className={cn(
                'h-auto justify-start gap-3 px-2.5 py-2.5 text-left',
                disabled && 'opacity-45',
              )}
              disabled={disabled}
              onClick={() => onAdd(type)}
              title={
                definition.unique && existingTypes.includes(type)
                  ? `${definition.label} already exists`
                  : definition.description
              }
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-body-sm font-medium">{definition.label}</span>
                <span className="block truncate text-caption font-normal text-foreground-muted">
                  {definition.navLabel}
                </span>
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
});
