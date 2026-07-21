import { createId } from './create-id.js';
import type { ContentBlockRecord, ContentBlockStatus, ContentBlockType } from './types.js';

/**
 * Lesson Section architecture.
 *
 * Hierarchy: Course → Module → Lesson → Section → Content Blocks.
 *
 * A section is a typed pedagogical unit inside a lesson (Hero, Story, Quiz…).
 * Sections carry presentation/behaviour `settings` (typed per section type)
 * while the actual teaching content lives in reusable content blocks attached
 * to the section. Nothing here is course-specific — every future course
 * composes lessons from the same section types.
 */

/** Canonical lesson section types, in the default pedagogical order. */
export const LESSON_SECTION_TYPES = [
  'hero',
  'story',
  'image',
  'visual',
  'flowchart',
  'mind_map',
  'timeline',
  'interactive_demo',
  'playground',
  'practice',
  'quiz',
  'summary',
  'xp_reward',
] as const;

export type LessonSectionType = (typeof LESSON_SECTION_TYPES)[number];

/** Default order sections appear in when scaffolding a new lesson. */
export const DEFAULT_LESSON_SECTION_ORDER: readonly LessonSectionType[] = [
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

// ---------------------------------------------------------------------------
// Per-section typed settings
// ---------------------------------------------------------------------------

export interface HeroSectionSettings {
  subtitle?: string | null;
  /** Illustration/cover asset for the hero. Empty means use the course cover. */
  illustrationUrl?: string | null;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
  estimatedMinutes?: number | null;
  xpReward?: number;
  showLearningObjectives?: boolean;
  showContinueButton?: boolean;
}

export type StoryTransition = 'fade' | 'slide' | 'zoom' | 'blur' | 'flip' | 'reveal';

export interface StorySectionSettings {
  /** Character archetypes featured in the story (rendered by the Story Engine). */
  characters?: Array<'mentor' | 'student' | 'robot' | 'mascot' | 'narrator'>;
  transition?: StoryTransition;
  /** Real-life scenario tag, e.g. "coffee-shop", "bank" — free-form, not enumerated. */
  scenario?: string | null;
  autoAdvance?: boolean;
}

export interface ImageSectionSettings {
  fit?: 'contain' | 'cover';
  allowZoom?: boolean;
  showCaption?: boolean;
  showAnnotations?: boolean;
}

export type VisualPanelKind =
  | 'flowchart'
  | 'mind_map'
  | 'timeline'
  | 'memory_diagram'
  | 'infographic'
  | 'interactive_diagram';

export interface VisualSectionSettings {
  /** Which tab the Visual Learning Container opens on. */
  defaultPanel?: VisualPanelKind;
  allowFullscreen?: boolean;
  allowDownload?: boolean;
  showNotesPanel?: boolean;
}

export interface FlowchartSectionSettings {
  orientation?: 'vertical' | 'horizontal';
  interactive?: boolean;
  showMinimap?: boolean;
}

export interface MindMapSectionSettings {
  initialDepth?: number;
  searchEnabled?: boolean;
  focusModeEnabled?: boolean;
}

export interface TimelineSectionSettings {
  orientation?: 'vertical' | 'horizontal';
  showProgress?: boolean;
}

export interface InteractiveDemoSectionSettings {
  /** Renderer kind resolved by the visualization registry (not hardcoded here). */
  demoKind?: string | null;
  autoplay?: boolean;
  showStepControls?: boolean;
}

export interface PlaygroundSectionSettings {
  language?: 'python' | 'javascript' | 'typescript' | 'sql' | 'html' | 'css';
  mode?: 'web' | 'script' | 'sql';
  showVariableInspector?: boolean;
  showAiActions?: boolean;
}

export interface PracticeSectionSettings {
  allowHints?: boolean;
  xpPerTask?: number;
  showSolutions?: boolean;
}

export interface QuizSectionSettings {
  passingScore?: number;
  maxAttempts?: number;
  shuffleQuestions?: boolean;
  showExplanations?: boolean;
}

export interface SummarySectionSettings {
  showKeyTakeaways?: boolean;
  showNextLesson?: boolean;
}

export type RewardCelebration = 'confetti' | 'trophy' | 'badge' | 'quiet';

export interface XpRewardSectionSettings {
  xpAmount?: number;
  bonusXp?: number | null;
  badgeId?: string | null;
  celebration?: RewardCelebration;
}

export type SectionSettingsMap = {
  hero: HeroSectionSettings;
  story: StorySectionSettings;
  image: ImageSectionSettings;
  visual: VisualSectionSettings;
  flowchart: FlowchartSectionSettings;
  mind_map: MindMapSectionSettings;
  timeline: TimelineSectionSettings;
  interactive_demo: InteractiveDemoSectionSettings;
  playground: PlaygroundSectionSettings;
  practice: PracticeSectionSettings;
  quiz: QuizSectionSettings;
  summary: SummarySectionSettings;
  xp_reward: XpRewardSectionSettings;
};

export type SectionSettings<T extends LessonSectionType = LessonSectionType> =
  SectionSettingsMap[T];

// ---------------------------------------------------------------------------
// Section records (the shared CMS/API/web contract)
// ---------------------------------------------------------------------------

export interface LessonSectionRecord<T extends LessonSectionType = LessonSectionType> {
  id: string;
  lessonId: string;
  type: T;
  /** Optional display title; falls back to the registry label. */
  title: string | null;
  description: string | null;
  status: ContentBlockStatus;
  sortOrder: number;
  settings: SectionSettingsMap[T];
  /** Reusable content blocks that make up the section body, in order. */
  blocks: ContentBlockRecord[];
  createdAt: string;
  updatedAt: string;
}

/** Lightweight section shape for lesson outlines/navigation (no blocks). */
export interface LessonSectionSummary {
  id: string;
  lessonId: string;
  type: LessonSectionType;
  title: string | null;
  status: ContentBlockStatus;
  sortOrder: number;
  blockCount: number;
}

export interface CreateLessonSectionRequest<T extends LessonSectionType = LessonSectionType> {
  lessonId: string;
  type: T;
  title?: string | null;
  description?: string | null;
  settings?: Partial<SectionSettingsMap[T]>;
  sortOrder?: number;
}

export interface UpdateLessonSectionRequest<T extends LessonSectionType = LessonSectionType> {
  title?: string | null;
  description?: string | null;
  status?: ContentBlockStatus;
  settings?: Partial<SectionSettingsMap[T]>;
  sortOrder?: number;
}

export interface ReorderLessonSectionsRequest {
  lessonId: string;
  items: Array<{ id: string; sortOrder: number }>;
}

// ---------------------------------------------------------------------------
// Section registry
// ---------------------------------------------------------------------------

export type SectionCategory = 'intro' | 'learn' | 'visualize' | 'practice' | 'assess' | 'wrap_up';

export interface SectionDefinition {
  type: LessonSectionType;
  label: string;
  /** Short label used by sticky lesson navigation. */
  navLabel: string;
  description: string;
  category: SectionCategory;
  /** Lucide icon name (resolved by the UI layer). */
  icon: string;
  /** At most one instance of this section per lesson. */
  unique: boolean;
  /** Block types authors may add inside this section. Empty = any block type. */
  allowedBlockTypes: readonly ContentBlockType[];
  /** Blocks scaffolded when the section is first created. */
  defaultBlockTypes: readonly ContentBlockType[];
}

export const SECTION_REGISTRY: Record<LessonSectionType, SectionDefinition> = {
  hero: {
    type: 'hero',
    label: 'Lesson Hero',
    navLabel: 'Overview',
    description: 'Cinematic opener with title, objectives, difficulty, and XP reward.',
    category: 'intro',
    icon: 'sparkles',
    unique: true,
    allowedBlockTypes: ['heading', 'paragraph', 'image', 'learning_objectives', 'prerequisites'],
    defaultBlockTypes: ['learning_objectives'],
  },
  story: {
    type: 'story',
    label: 'Story Mode',
    navLabel: 'Story',
    description: 'Real-life narrative told in scenes with characters and dialogue.',
    category: 'intro',
    icon: 'book-open',
    unique: false,
    allowedBlockTypes: ['paragraph', 'image', 'animation', 'callout'],
    defaultBlockTypes: ['paragraph'],
  },
  image: {
    type: 'image',
    label: 'Image',
    navLabel: 'Image',
    description: 'Responsive learning image with caption, zoom, and annotations.',
    category: 'visualize',
    icon: 'image',
    unique: false,
    allowedBlockTypes: ['image', 'paragraph'],
    defaultBlockTypes: ['image'],
  },
  visual: {
    type: 'visual',
    label: 'Visual Learning',
    navLabel: 'Visual',
    description: 'Tabbed visual container: diagrams, infographics, and memory models.',
    category: 'visualize',
    icon: 'layout-grid',
    unique: false,
    allowedBlockTypes: [
      'image',
      'flowchart',
      'mind_map',
      'timeline',
      'interactive_diagram',
      'interactive_learning',
      'animation',
      'table',
    ],
    defaultBlockTypes: [],
  },
  flowchart: {
    type: 'flowchart',
    label: 'Flowchart',
    navLabel: 'Flowchart',
    description: 'Animated flowchart explaining a process step by step.',
    category: 'visualize',
    icon: 'git-branch',
    unique: false,
    allowedBlockTypes: ['flowchart', 'paragraph'],
    defaultBlockTypes: ['flowchart'],
  },
  mind_map: {
    type: 'mind_map',
    label: 'Mind Map',
    navLabel: 'Mind Map',
    description: 'Expandable concept map connecting related ideas.',
    category: 'visualize',
    icon: 'network',
    unique: false,
    allowedBlockTypes: ['mind_map', 'paragraph'],
    defaultBlockTypes: ['mind_map'],
  },
  timeline: {
    type: 'timeline',
    label: 'Timeline',
    navLabel: 'Timeline',
    description: 'Chronological milestones with clickable details.',
    category: 'visualize',
    icon: 'clock',
    unique: false,
    allowedBlockTypes: ['timeline', 'paragraph'],
    defaultBlockTypes: ['timeline'],
  },
  interactive_demo: {
    type: 'interactive_demo',
    label: 'Interactive Demo',
    navLabel: 'Demo',
    description: 'Hands-on interactive visualization of the concept.',
    category: 'learn',
    icon: 'boxes',
    unique: false,
    allowedBlockTypes: ['interactive_diagram', 'interactive_learning', 'animation', 'paragraph', 'video'],
    defaultBlockTypes: ['interactive_learning'],
  },
  playground: {
    type: 'playground',
    label: 'Playground',
    navLabel: 'Playground',
    description: 'Live code editor where learners experiment safely.',
    category: 'practice',
    icon: 'terminal',
    unique: false,
    allowedBlockTypes: ['code_playground', 'code_block', 'paragraph', 'tip'],
    defaultBlockTypes: ['code_playground'],
  },
  practice: {
    type: 'practice',
    label: 'Practice Challenge',
    navLabel: 'Practice',
    description: 'Guided exercises and assignments with hints.',
    category: 'practice',
    icon: 'target',
    unique: false,
    allowedBlockTypes: [
      'assignment',
      'code_playground',
      'interactive_learning',
      'mini_project',
      'paragraph',
      'tip',
    ],
    defaultBlockTypes: ['assignment'],
  },
  quiz: {
    type: 'quiz',
    label: 'Quiz',
    navLabel: 'Quiz',
    description: 'Knowledge check with scored questions.',
    category: 'assess',
    icon: 'help-circle',
    unique: false,
    allowedBlockTypes: ['quiz', 'paragraph'],
    defaultBlockTypes: ['quiz'],
  },
  summary: {
    type: 'summary',
    label: 'Summary',
    navLabel: 'Summary',
    description: 'Key takeaways, cheat sheet, and revision material.',
    category: 'wrap_up',
    icon: 'list-checks',
    unique: true,
    allowedBlockTypes: ['summary', 'cheat_sheet', 'flashcards', 'external_links', 'download_resources'],
    defaultBlockTypes: ['summary'],
  },
  xp_reward: {
    type: 'xp_reward',
    label: 'XP Reward',
    navLabel: 'Reward',
    description: 'Completion celebration with XP, badges, and next-lesson link.',
    category: 'wrap_up',
    icon: 'trophy',
    unique: true,
    allowedBlockTypes: [],
    defaultBlockTypes: [],
  },
};

export const SECTION_DEFINITIONS: readonly SectionDefinition[] = LESSON_SECTION_TYPES.map(
  (type) => SECTION_REGISTRY[type],
);

export function getSectionDefinition(type: LessonSectionType): SectionDefinition {
  return SECTION_REGISTRY[type];
}

export function isLessonSectionType(value: unknown): value is LessonSectionType {
  return (
    typeof value === 'string' && (LESSON_SECTION_TYPES as readonly string[]).includes(value)
  );
}

/** Whether a block type may be placed inside the given section type. */
export function isBlockAllowedInSection(
  section: LessonSectionType,
  block: ContentBlockType,
): boolean {
  const allowed = SECTION_REGISTRY[section].allowedBlockTypes;
  return allowed.length === 0 || allowed.includes(block);
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

export function createDefaultSectionSettings<T extends LessonSectionType>(
  type: T,
): SectionSettingsMap[T] {
  const defaults: { [K in LessonSectionType]: SectionSettingsMap[K] } = {
    hero: {
      subtitle: null,
      illustrationUrl: null,
      difficulty: null,
      estimatedMinutes: null,
      xpReward: 50,
      showLearningObjectives: true,
      showContinueButton: true,
    },
    story: { characters: ['mentor', 'student'], transition: 'fade', scenario: null, autoAdvance: false },
    image: { fit: 'contain', allowZoom: true, showCaption: true, showAnnotations: true },
    visual: {
      defaultPanel: 'flowchart',
      allowFullscreen: true,
      allowDownload: true,
      showNotesPanel: true,
    },
    flowchart: { orientation: 'vertical', interactive: true, showMinimap: false },
    mind_map: { initialDepth: 2, searchEnabled: true, focusModeEnabled: true },
    timeline: { orientation: 'vertical', showProgress: true },
    interactive_demo: { demoKind: null, autoplay: false, showStepControls: true },
    playground: {
      language: 'python',
      mode: 'script',
      showVariableInspector: true,
      showAiActions: true,
    },
    practice: { allowHints: true, xpPerTask: 10, showSolutions: false },
    quiz: { passingScore: 70, maxAttempts: 3, shuffleQuestions: false, showExplanations: true },
    summary: { showKeyTakeaways: true, showNextLesson: true },
    xp_reward: { xpAmount: 100, bonusXp: null, badgeId: null, celebration: 'confetti' },
  };
  return defaults[type];
}

/** New unsaved section record with sensible defaults (no content). */
export function createSectionWithDefaults<T extends LessonSectionType>(
  type: T,
  lessonId: string,
  sortOrder: number,
): LessonSectionRecord<T> {
  const now = new Date().toISOString();
  return {
    id: createId(),
    lessonId,
    type,
    title: SECTION_REGISTRY[type].label,
    description: null,
    status: 'draft',
    sortOrder,
    settings: createDefaultSectionSettings(type),
    blocks: [],
    createdAt: now,
    updatedAt: now,
  };
}
