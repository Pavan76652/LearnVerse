import type { InteractiveDiagramData } from '../interactive-diagram';
import type { MemoryDiagramData } from '../memory-diagram';

export const INTERACTIVE_LEARNING_BLOCK_TYPES = [
  'click_to_explore',
  'drag_drop',
  'match_items',
  'step_navigation',
  'reveal_answer',
  'before_after',
  'interactive_cards',
  'interactive_diagram',
  'memory_simulation',
  'practice_widget',
] as const;

export type InteractiveLearningBlockType =
  (typeof INTERACTIVE_LEARNING_BLOCK_TYPES)[number];

export interface InteractiveBlockBase {
  id: string;
  type: InteractiveLearningBlockType;
  title?: string;
  instructions?: string;
}

export interface ExploreItem {
  id: string;
  label: string;
  description: string;
  eyebrow?: string;
  icon?: ExploreIconName;
  image?: ExploreImage;
  hotspot?: ExploreHotspot;
}

export type ExploreIconName =
  | 'book'
  | 'eye'
  | 'info'
  | 'lightbulb'
  | 'search'
  | 'sparkles'
  | 'target'
  | 'zap';

export interface ExploreImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ExploreHotspot {
  /** Horizontal position as a percentage of the stage width. */
  x: number;
  /** Vertical position as a percentage of the stage height. */
  y: number;
}

export interface ClickToExploreBlock extends InteractiveBlockBase {
  type: 'click_to_explore';
  items: ExploreItem[];
  allowMultiple?: boolean;
  /** Enforces exploration in the order supplied by `items`. */
  sequential?: boolean;
  /** Uses hotspots when a stage image and positioned items are available. */
  layout?: 'auto' | 'cards' | 'hotspots';
  stageImage?: ExploreImage;
  resetLabel?: string;
}

export interface DragDropItem {
  id: string;
  label: string;
  targetId?: string;
  description?: string;
  image?: ExploreImage;
}

export interface DropTarget {
  id: string;
  label: string;
  description?: string;
  capacity?: number;
}

export type DragDropMode =
  | 'sort'
  | 'match_pairs'
  | 'arrange_steps'
  | 'categorize'
  | 'fill_containers';

export interface DragDropBlock extends InteractiveBlockBase {
  type: 'drag_drop';
  items: DragDropItem[];
  mode?: DragDropMode;
  targets?: DropTarget[];
  /** Correct item order for sorting and step arrangement activities. */
  correctOrder?: string[];
  /** Check each move immediately and return invalid placements to the source. */
  validateOnDrop?: boolean;
  resetLabel?: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchItemsBlock extends InteractiveBlockBase {
  type: 'match_items';
  pairs: MatchPair[];
}

export interface LearningStep {
  id: string;
  title: string;
  content: string;
  label?: string;
  eyebrow?: string;
  icon?: ExploreIconName;
  image?: ExploreImage;
  /** Optional callout highlighted during this step. */
  highlight?: string;
  /** Auto-play dwell time in milliseconds for this step. */
  durationMs?: number;
}

export interface StepNavigationBlock extends InteractiveBlockBase {
  type: 'step_navigation';
  steps: LearningStep[];
  /** Default auto-play interval in ms when a step has no durationMs. */
  autoPlayIntervalMs?: number;
  /** Start autoplay as soon as the simulator mounts. */
  autoPlayOnMount?: boolean;
  /** Allow jumping to any step via the progress timeline. */
  allowJump?: boolean;
  restartLabel?: string;
}

export interface RevealAnswerBlock extends InteractiveBlockBase {
  type: 'reveal_answer';
  prompt: string;
  answer: string;
  hint?: string;
}

export interface ComparisonSide {
  title: string;
  content: string;
  label?: string;
}

export interface BeforeAfterBlock extends InteractiveBlockBase {
  type: 'before_after';
  before: ComparisonSide;
  after: ComparisonSide;
}

export type InteractiveCardVariant =
  | 'flip'
  | 'expand'
  | 'hover'
  | 'swipe'
  | 'comparison';

export interface LearningCard {
  id: string;
  title: string;
  summary: string;
  details: string;
  eyebrow?: string;
  icon?: ExploreIconName;
  image?: ExploreImage;
  /** Two-sided content used by comparison cards. */
  compare?: {
    left: ComparisonSide;
    right: ComparisonSide;
  };
}

export interface InteractiveCardsBlock extends InteractiveBlockBase {
  type: 'interactive_cards';
  cards: LearningCard[];
  variant?: InteractiveCardVariant;
  resetLabel?: string;
}

export interface InteractiveDiagramLearningBlock extends InteractiveBlockBase {
  type: 'interactive_diagram';
  data: InteractiveDiagramData;
}

export interface MemorySimulationBlock extends InteractiveBlockBase {
  type: 'memory_simulation';
  data: MemoryDiagramData;
  /** Auto-play interval in ms between steps. */
  autoPlayIntervalMs?: number;
  /** Start playing as soon as the simulation mounts. */
  autoPlayOnMount?: boolean;
  restartLabel?: string;
}

export interface PracticeOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface PracticeWidgetBlock extends InteractiveBlockBase {
  type: 'practice_widget';
  prompt: string;
  input: 'text' | 'single_choice' | 'multiple_choice';
  acceptedAnswers?: string[];
  options?: PracticeOption[];
  caseSensitive?: boolean;
  hint?: string;
  explanation?: string;
}

export type InteractiveLearningBlock =
  | ClickToExploreBlock
  | DragDropBlock
  | MatchItemsBlock
  | StepNavigationBlock
  | RevealAnswerBlock
  | BeforeAfterBlock
  | InteractiveCardsBlock
  | InteractiveDiagramLearningBlock
  | MemorySimulationBlock
  | PracticeWidgetBlock;

export interface InteractionProgress {
  blockId: string;
  completed: boolean;
  progress: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function isInteractiveLearningBlock(value: unknown): value is InteractiveLearningBlock {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.type !== 'string') {
    return false;
  }
  if (!INTERACTIVE_LEARNING_BLOCK_TYPES.includes(value.type as InteractiveLearningBlockType)) {
    return false;
  }

  switch (value.type) {
    case 'click_to_explore':
      return Array.isArray(value.items);
    case 'drag_drop':
      return (
        Array.isArray(value.items) &&
        (value.targets === undefined || Array.isArray(value.targets)) &&
        (value.correctOrder === undefined || Array.isArray(value.correctOrder))
      );
    case 'match_items':
      return Array.isArray(value.pairs);
    case 'step_navigation':
      return Array.isArray(value.steps);
    case 'reveal_answer':
      return typeof value.prompt === 'string' && typeof value.answer === 'string';
    case 'before_after':
      return isRecord(value.before) && isRecord(value.after);
    case 'interactive_cards':
      return Array.isArray(value.cards);
    case 'interactive_diagram':
      return isRecord(value.data) && Array.isArray(value.data.parts);
    case 'memory_simulation':
      return isRecord(value.data) && Array.isArray(value.data.steps);
    case 'practice_widget':
      return (
        typeof value.prompt === 'string' &&
        (value.input === 'text' ||
          value.input === 'single_choice' ||
          value.input === 'multiple_choice')
      );
    default:
      return false;
  }
}
