import type {
  AiRecommendationItem,
  LearnerAnalysisProfile,
  RecommendationDailyGoalSignal,
  RecommendationLessonSignal,
} from '@learnverse/types';

export interface WeakTopicItem {
  topicId: string;
  title: string;
  courseTitle: string;
  avgScore: number;
}

export interface RecommendationUiModel {
  continueLearning: RecommendationLessonSignal[];
  weakTopics: WeakTopicItem[];
  reviewSuggestions: AiRecommendationItem[];
  practiceSuggestions: AiRecommendationItem[];
  todayGoal: RecommendationDailyGoalSignal | null;
  recommendedLesson: AiRecommendationItem | null;
  otherSuggestions: AiRecommendationItem[];
}

const REVIEW_TYPES = new Set(['revision']);
const PRACTICE_TYPES = new Set(['practice_question', 'challenge', 'interview_question', 'project']);
const LESSON_TYPES = new Set(['next_lesson', 'lesson', 'course']);

function itemKey(item: AiRecommendationItem, index: number): string {
  return String(item.metadata.id ?? `${item.type}-${item.title}-${index}`);
}

function isSameItem(a: AiRecommendationItem, b: AiRecommendationItem): boolean {
  if (a.metadata.id && b.metadata.id) return a.metadata.id === b.metadata.id;
  return a.title === b.title && a.type === b.type;
}

/**
 * Partitions engine + next-best payloads into the Recommendation UI sections.
 * Pure — reusable across hub, widgets, and tests.
 */
export function buildRecommendationUiModel(input: {
  profile: LearnerAnalysisProfile;
  recommendations: AiRecommendationItem[];
  nextBest?: AiRecommendationItem | null;
}): RecommendationUiModel {
  const { profile, recommendations, nextBest = null } = input;

  const continueLearning = [
    ...profile.incompleteLessons,
    ...profile.recentlyViewedLessons.filter(
      (lesson) => !profile.incompleteLessons.some((i) => i.lessonId === lesson.lessonId),
    ),
  ].slice(0, 4);

  const weakTopics = profile.weakTopics.slice(0, 6);

  const reviewSuggestions = recommendations
    .filter((item) => REVIEW_TYPES.has(item.type) || item.reason === 'weak_topic')
    .slice(0, 4);

  const practiceSuggestions = recommendations
    .filter((item) => PRACTICE_TYPES.has(item.type))
    .slice(0, 4);

  const lessonCandidates = recommendations.filter((item) => LESSON_TYPES.has(item.type));
  const recommendedLesson =
    (nextBest && LESSON_TYPES.has(nextBest.type) ? nextBest : null) ??
    lessonCandidates[0] ??
    nextBest;

  const claimed = new Set<string>();
  const mark = (items: AiRecommendationItem[]) => {
    items.forEach((item, index) => claimed.add(itemKey(item, index)));
  };
  mark(reviewSuggestions);
  mark(practiceSuggestions);
  if (recommendedLesson) claimed.add(itemKey(recommendedLesson, 0));

  const otherSuggestions = recommendations
    .filter((item, index) => {
      if (recommendedLesson && isSameItem(item, recommendedLesson)) return false;
      if (claimed.has(itemKey(item, index))) return false;
      if (REVIEW_TYPES.has(item.type) || PRACTICE_TYPES.has(item.type)) return false;
      if (item.type === 'daily_goal') return false;
      return true;
    })
    .slice(0, 4);

  return {
    continueLearning,
    weakTopics,
    reviewSuggestions,
    practiceSuggestions,
    todayGoal: profile.dailyGoal,
    recommendedLesson,
    otherSuggestions,
  };
}

export function lessonHref(lesson: RecommendationLessonSignal): string {
  return `/learn/lessons/${lesson.lessonId}`;
}

export function resolveRecommendationHref(item: AiRecommendationItem): string | undefined {
  return (
    item.href ??
    (typeof item.metadata.href === 'string' ? item.metadata.href : undefined) ??
    (typeof item.metadata.lessonId === 'string'
      ? `/learn/lessons/${item.metadata.lessonId}`
      : undefined) ??
    (typeof item.metadata.slug === 'string' ? `/courses/${item.metadata.slug}` : undefined) ??
    (item.type === 'revision' ? '/learn/revision' : undefined) ??
    (item.type === 'practice_question' || item.type === 'challenge' ? '/playground' : undefined)
  );
}
