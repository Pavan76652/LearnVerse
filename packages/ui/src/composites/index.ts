/**
 * Composite components — higher-level, page-ready building blocks composed
 * from the core primitives. All support Framer Motion entrances (opt out
 * with `animated={false}`), both themes, and `prefers-reduced-motion`.
 *
 * Code Block, Empty State, and Loading Skeleton live in `../components`
 * (CodeBlock, EmptyState, Skeleton) — reused, not duplicated.
 */
export { HeroSection, type HeroSectionProps } from './hero-section.js';
export { SectionHeader, type SectionHeaderProps } from './section-header.js';
export { GlassCard, type GlassCardProps } from './glass-card.js';
export { InfoCard, type InfoCardProps, type InfoCardTone } from './info-card.js';
export { StoryCard, type StoryCardProps, type StoryCardTone } from './story-card.js';
export { ImageCard, type ImageCardProps } from './image-card.js';
export { FeatureCard, type FeatureCardProps, type FeatureCardTone } from './feature-card.js';
export { AnimatedButton, type AnimatedButtonProps } from './animated-button.js';
export { ProgressCard, type ProgressCardProps } from './progress-card.js';
export { AchievementCard, type AchievementCardProps } from './achievement-card.js';
export { TimelineCard, type TimelineCardProps, type TimelineEntry } from './timeline-card.js';
export { FlowchartCard, type FlowchartCardProps, type FlowStep } from './flowchart-card.js';
export { QuizCard, type QuizCardProps, type QuizOption } from './quiz-card.js';
export { PlaygroundContainer, type PlaygroundContainerProps } from './playground-container.js';
export { NotesCard, type NotesCardProps } from './notes-card.js';
export { AiChatBubble, type AiChatBubbleProps } from './chat-bubble.js';
export { StatisticsCard, type StatisticsCardProps } from './statistics-card.js';
