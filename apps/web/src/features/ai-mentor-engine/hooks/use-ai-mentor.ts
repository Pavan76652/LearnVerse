import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateMentorConversationRequest,
  ListMentorConversationsQuery,
  MentorHistoryQuery,
  MentorSuggestionsRequest,
  SendMentorMessageRequest,
  UpdateMentorConversationRequest,
} from '@learnverse/types';
import * as api from '../api/ai-mentor-api';

export const mentorKeys = {
  all: ['ai-mentor'] as const,
  capabilities: () => [...mentorKeys.all, 'capabilities'] as const,
  conversations: (query?: ListMentorConversationsQuery) =>
    [...mentorKeys.all, 'conversations', query ?? {}] as const,
  conversation: (id: string) => [...mentorKeys.all, 'conversation', id] as const,
  history: (id: string, query?: MentorHistoryQuery) =>
    [...mentorKeys.all, 'history', id, query ?? {}] as const,
  suggestions: (input: MentorSuggestionsRequest) =>
    [...mentorKeys.all, 'suggestions', input] as const,
};

export function useMentorCapabilities() {
  return useQuery({
    queryKey: mentorKeys.capabilities(),
    queryFn: api.getMentorCapabilities,
    staleTime: 60_000,
  });
}

export function useMentorConversations(query?: ListMentorConversationsQuery) {
  return useQuery({
    queryKey: mentorKeys.conversations(query),
    queryFn: () => api.listMentorConversations(query),
  });
}

export function useMentorConversation(conversationId: string | undefined) {
  return useQuery({
    queryKey: mentorKeys.conversation(conversationId ?? ''),
    queryFn: () => api.getMentorConversation(conversationId!),
    enabled: Boolean(conversationId),
  });
}

export function useMentorHistory(conversationId: string | undefined, query?: MentorHistoryQuery) {
  return useQuery({
    queryKey: mentorKeys.history(conversationId ?? '', query),
    queryFn: () => api.getMentorHistory(conversationId!, query),
    enabled: Boolean(conversationId),
  });
}

export function useMentorSuggestions(input: MentorSuggestionsRequest, enabled = true) {
  return useQuery({
    queryKey: mentorKeys.suggestions(input),
    queryFn: () => api.getMentorSuggestions(input),
    enabled,
    staleTime: 30_000,
  });
}

export function useCreateMentorConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMentorConversationRequest) => api.createMentorConversation(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mentorKeys.all });
    },
  });
}

export function useUpdateMentorConversation(conversationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateMentorConversationRequest) =>
      api.updateMentorConversation(conversationId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mentorKeys.conversation(conversationId) });
      void qc.invalidateQueries({ queryKey: [...mentorKeys.all, 'conversations'] });
    },
  });
}

export function useSendMentorMessage(conversationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SendMentorMessageRequest) => api.sendMentorMessage(conversationId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mentorKeys.conversation(conversationId) });
      void qc.invalidateQueries({ queryKey: [...mentorKeys.all, 'history', conversationId] });
      void qc.invalidateQueries({ queryKey: [...mentorKeys.all, 'conversations'] });
    },
  });
}
