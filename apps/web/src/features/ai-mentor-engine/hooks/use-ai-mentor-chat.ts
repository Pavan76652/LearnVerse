import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MentorIntent, MentorSuggestion } from '@learnverse/types';
import {
  CODE_PROMPTS,
  HOME_SUGGESTIONS,
  LEARNING_PROMPTS,
  MENTOR_QUICK_ACTIONS,
  buildStubAssistantReply,
  createId,
  deriveConversationTitle,
  type MentorQuickActionId,
  type MentorUiConversation,
  type MentorUiMessage,
  type MentorUiView,
} from '../lib/mentor-ui-content';

const STORAGE_KEY = 'lv-ai-mentor-conversations-v1';
const TYPING_MS = 900;

function loadConversations(): MentorUiConversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MentorUiConversation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistConversations(items: MentorUiConversation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    /* ignore quota */
  }
}

export function useAiMentorChat() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<MentorUiView>('home');
  const [conversations, setConversations] = useState<MentorUiConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [promptTab, setPromptTab] = useState<'suggested' | 'learning' | 'code'>('suggested');

  useEffect(() => {
    setConversations(loadConversations());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistConversations(conversations);
  }, [conversations, hydrated]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const recentConversations = useMemo(
    () =>
      [...conversations].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [conversations],
  );

  const openAssistant = useCallback(() => {
    setOpen(true);
    if (!activeId) setView('home');
  }, [activeId]);

  const closeAssistant = useCallback(() => {
    setOpen(false);
  }, []);

  const toggleAssistant = useCallback(() => {
    setOpen((value) => {
      if (!value && !activeId) setView('home');
      return !value;
    });
  }, [activeId]);

  const startNewChat = useCallback(() => {
    setActiveId(null);
    setDraft('');
    setTyping(false);
    setView('home');
  }, []);

  const openHistory = useCallback(() => {
    setView('history');
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
    setView('chat');
  }, []);

  const sendMessage = useCallback(
    (content: string, intent?: MentorIntent | null) => {
      const trimmed = content.trim();
      if (!trimmed || typing) return;

      const now = new Date().toISOString();
      const userMessage: MentorUiMessage = {
        id: createId('msg'),
        role: 'user',
        content: trimmed,
        intent: intent ?? null,
        createdAt: now,
      };

      let conversationId = activeId;
      if (!conversationId) {
        conversationId = createId('conv');
        const created: MentorUiConversation = {
          id: conversationId,
          title: deriveConversationTitle(trimmed),
          intent: intent ?? null,
          updatedAt: now,
          messages: [],
        };
        setConversations((prev) => [created, ...prev]);
        setActiveId(conversationId);
      }

      setView('chat');
      setDraft('');
      setTyping(true);

      // Optimistically show the user message
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                updatedAt: now,
                messages: [...c.messages, userMessage],
              }
            : c,
        ),
      );

      const targetId = conversationId;
      window.setTimeout(() => {
        const assistant: MentorUiMessage = {
          id: createId('msg'),
          role: 'assistant',
          content: buildStubAssistantReply(trimmed, intent),
          intent: intent ?? null,
          createdAt: new Date().toISOString(),
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetId
              ? {
                  ...c,
                  title:
                    c.messages.filter((m) => m.role === 'user').length <= 1
                      ? deriveConversationTitle(trimmed)
                      : c.title,
                  intent: intent ?? c.intent,
                  updatedAt: assistant.createdAt,
                  messages: [...c.messages, assistant],
                }
              : c,
          ),
        );
        setTyping(false);
      }, TYPING_MS);
    },
    [activeId, typing],
  );

  const applyQuickAction = useCallback(
    (actionId: MentorQuickActionId) => {
      const action = MENTOR_QUICK_ACTIONS.find((a) => a.id === actionId);
      if (!action) return;
      setDraft(action.prompt);
      setView('chat');
      if (!activeId) {
        const id = createId('conv');
        const now = new Date().toISOString();
        setConversations((prev) => [
          {
            id,
            title: action.label,
            intent: action.intent,
            updatedAt: now,
            messages: [],
          },
          ...prev,
        ]);
        setActiveId(id);
      }
    },
    [activeId],
  );

  const applySuggestion = useCallback(
    (suggestion: MentorSuggestion) => {
      if (suggestion.prompt) {
        sendMessage(suggestion.prompt, suggestion.intent);
      }
    },
    [sendMessage],
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
        setView('home');
      }
    },
    [activeId],
  );

  const suggestions =
    promptTab === 'learning' ? LEARNING_PROMPTS : promptTab === 'code' ? CODE_PROMPTS : HOME_SUGGESTIONS;

  return {
    open,
    view,
    draft,
    typing,
    promptTab,
    activeId,
    activeConversation,
    recentConversations,
    quickActions: MENTOR_QUICK_ACTIONS,
    suggestions,
    setDraft,
    setPromptTab,
    setView,
    openAssistant,
    closeAssistant,
    toggleAssistant,
    startNewChat,
    openHistory,
    selectConversation,
    sendMessage,
    applyQuickAction,
    applySuggestion,
    deleteConversation,
  };
}

export type AiMentorChatController = ReturnType<typeof useAiMentorChat>;
