/**
 * AI Mentor Engine
 *
 * Architecture (API/hooks) + floating chat interface.
 * Chat UI uses local stub replies — no live AI provider yet.
 * Not wired into lessons, dashboard page content, or admin panel.
 */
export * from './api/ai-mentor-api';
export * from './hooks/use-ai-mentor';
export * from './hooks/use-ai-mentor-chat';
export { AiMentorAssistant } from './components/AiMentorAssistant';
export { AiMentorFab } from './components/AiMentorFab';
export { AiMentorPanel } from './components/AiMentorPanel';
