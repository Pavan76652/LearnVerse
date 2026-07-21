/** Platform-wide mentor capabilities — distinct from lesson-scoped AI tutor modes. */
export type MentorIntent =
  | 'explain_concept'
  | 'give_hint'
  | 'answer_question'
  | 'recommend_lesson'
  | 'motivate'
  | 'encourage_practice'
  | 'explain_quiz_mistake'
  | 'review_code';

export type MentorSurface =
  | 'global'
  | 'lesson'
  | 'quiz'
  | 'playground'
  | 'profile'
  | 'calendar'
  | 'skill_tree';

export type MentorConversationStatus = 'active' | 'archived';

export type MentorMessageRole = 'user' | 'assistant' | 'system';

export type MentorSuggestionType =
  | 'starter_prompt'
  | 'follow_up'
  | 'lesson_recommendation'
  | 'practice_nudge'
  | 'motivation'
  | 'hint'
  | 'quiz_review'
  | 'code_review';

export type MentorSuggestionPriority = 'low' | 'medium' | 'high';

/** Rich, surface-agnostic context passed into mentor orchestration. */
export interface MentorContext {
  surface?: MentorSurface;
  courseId?: string;
  courseTitle?: string;
  lessonId?: string;
  lessonTitle?: string;
  lessonSummary?: string;
  blockContent?: string;
  topic?: string;
  concept?: string;
  quizQuestionId?: string;
  quizQuestion?: string;
  quizOptions?: string[];
  selectedAnswer?: string;
  correctAnswer?: string;
  quizAttemptId?: string;
  code?: string;
  language?: string;
  playgroundSessionId?: string;
  streakDays?: number;
  level?: number;
  xp?: number;
  completedLessons?: string[];
  weakTopics?: string[];
  goals?: string[];
  interests?: string[];
}

export interface MentorConversationSummary {
  id: string;
  title: string | null;
  status: MentorConversationStatus;
  surface: MentorSurface;
  activeIntent: MentorIntent | null;
  courseId: string | null;
  lessonId: string | null;
  messageCount: number;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MentorMessageMetadata {
  intent?: MentorIntent;
  suggestionIds?: string[];
  provider?: string;
  model?: string;
  latencyMs?: number;
  stub?: boolean;
  [key: string]: unknown;
}

export interface MentorMessageItem {
  id: string;
  conversationId: string;
  role: MentorMessageRole;
  intent: MentorIntent | null;
  content: string;
  metadata: MentorMessageMetadata | null;
  promptTokens: number;
  completionTokens: number;
  createdAt: string;
}

export interface MentorConversationDetail extends MentorConversationSummary {
  context: MentorContext | null;
  messages: MentorMessageItem[];
}

export interface MentorSuggestionAction {
  type: 'send_prompt' | 'open_lesson' | 'start_practice' | 'open_quiz_review' | 'open_playground';
  label: string;
  payload?: Record<string, string>;
}

export interface MentorSuggestion {
  id: string;
  type: MentorSuggestionType;
  intent: MentorIntent;
  title: string;
  description?: string;
  prompt?: string;
  priority: MentorSuggestionPriority;
  action?: MentorSuggestionAction;
}

export interface CreateMentorConversationRequest {
  title?: string;
  surface?: MentorSurface;
  intent?: MentorIntent;
  courseId?: string;
  lessonId?: string;
  context?: MentorContext;
}

export interface UpdateMentorConversationRequest {
  title?: string;
  status?: MentorConversationStatus;
  activeIntent?: MentorIntent | null;
  context?: MentorContext;
}

export interface SendMentorMessageRequest {
  content: string;
  intent?: MentorIntent;
  context?: MentorContext;
}

export interface SendMentorMessageResponse {
  conversation: MentorConversationSummary;
  userMessage: MentorMessageItem;
  assistantMessage: MentorMessageItem;
  suggestions: MentorSuggestion[];
}

export interface MentorSuggestionsRequest {
  surface?: MentorSurface;
  courseId?: string;
  lessonId?: string;
  context?: MentorContext;
}

export interface MentorSuggestionsResponse {
  suggestions: MentorSuggestion[];
}

export interface ListMentorConversationsQuery {
  status?: MentorConversationStatus;
  surface?: MentorSurface;
  courseId?: string;
  lessonId?: string;
  limit?: number;
  cursor?: string;
}

export interface MentorConversationListResult {
  items: MentorConversationSummary[];
  nextCursor: string | null;
}

export interface MentorHistoryQuery {
  limit?: number;
  cursor?: string;
  direction?: 'older' | 'newer';
}

export interface MentorHistoryPage {
  messages: MentorMessageItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface MentorCapabilitiesResponse {
  intents: MentorIntent[];
  surfaces: MentorSurface[];
  providerReady: boolean;
  providerName: string;
}

export const MENTOR_INTENT_LABELS: Record<MentorIntent, string> = {
  explain_concept: 'Explain a concept',
  give_hint: 'Get a hint',
  answer_question: 'Ask a question',
  recommend_lesson: 'Recommend a lesson',
  motivate: 'Stay motivated',
  encourage_practice: 'Practice more',
  explain_quiz_mistake: 'Review quiz mistakes',
  review_code: 'Review my code',
};

export const MENTOR_SURFACE_LABELS: Record<MentorSurface, string> = {
  global: 'Anywhere',
  lesson: 'Lesson',
  quiz: 'Quiz',
  playground: 'Playground',
  profile: 'Profile',
  calendar: 'Calendar',
  skill_tree: 'Skill tree',
};
