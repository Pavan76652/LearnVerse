import type {
  ApiResponse,
  CreateMentorConversationRequest,
  ListMentorConversationsQuery,
  MentorCapabilitiesResponse,
  MentorConversationDetail,
  MentorConversationListResult,
  MentorConversationSummary,
  MentorHistoryPage,
  MentorHistoryQuery,
  MentorSuggestionsRequest,
  MentorSuggestionsResponse,
  SendMentorMessageRequest,
  SendMentorMessageResponse,
  UpdateMentorConversationRequest,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getMentorCapabilities(): Promise<MentorCapabilitiesResponse> {
  const res = await apiClient.get<ApiResponse<MentorCapabilitiesResponse>>(
    '/ai-mentor/capabilities',
  );
  return res.data.data;
}

export async function createMentorConversation(
  input: CreateMentorConversationRequest,
): Promise<MentorConversationSummary> {
  const res = await apiClient.post<ApiResponse<MentorConversationSummary>>(
    '/ai-mentor/conversations',
    input,
  );
  return res.data.data;
}

export async function listMentorConversations(
  query?: ListMentorConversationsQuery,
): Promise<MentorConversationListResult> {
  const res = await apiClient.get<ApiResponse<MentorConversationListResult>>(
    '/ai-mentor/conversations',
    { params: query },
  );
  return res.data.data;
}

export async function getMentorConversation(
  conversationId: string,
): Promise<MentorConversationDetail> {
  const res = await apiClient.get<ApiResponse<MentorConversationDetail>>(
    `/ai-mentor/conversations/${conversationId}`,
  );
  return res.data.data;
}

export async function updateMentorConversation(
  conversationId: string,
  input: UpdateMentorConversationRequest,
): Promise<MentorConversationSummary> {
  const res = await apiClient.patch<ApiResponse<MentorConversationSummary>>(
    `/ai-mentor/conversations/${conversationId}`,
    input,
  );
  return res.data.data;
}

export async function getMentorHistory(
  conversationId: string,
  query?: MentorHistoryQuery,
): Promise<MentorHistoryPage> {
  const res = await apiClient.get<ApiResponse<MentorHistoryPage>>(
    `/ai-mentor/conversations/${conversationId}/messages`,
    { params: query },
  );
  return res.data.data;
}

export async function sendMentorMessage(
  conversationId: string,
  input: SendMentorMessageRequest,
): Promise<SendMentorMessageResponse> {
  const res = await apiClient.post<ApiResponse<SendMentorMessageResponse>>(
    `/ai-mentor/conversations/${conversationId}/messages`,
    input,
  );
  return res.data.data;
}

export async function getMentorSuggestions(
  input: MentorSuggestionsRequest,
): Promise<MentorSuggestionsResponse> {
  const res = await apiClient.post<ApiResponse<MentorSuggestionsResponse>>(
    '/ai-mentor/suggestions',
    input,
  );
  return res.data.data;
}
