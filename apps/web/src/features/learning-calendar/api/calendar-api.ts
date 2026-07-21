import type {
  LearningCalendarDay,
  LearningCalendarResponse,
  LearningCalendarView,
} from '@learnverse/types';
import type { ApiResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getLearningCalendar(params: {
  view?: LearningCalendarView;
  anchor?: string;
}): Promise<LearningCalendarResponse> {
  const res = await apiClient.get<ApiResponse<LearningCalendarResponse>>(
    '/learning-analytics/calendar',
    { params },
  );
  return res.data.data;
}

export type { LearningCalendarDay, LearningCalendarResponse, LearningCalendarView };
