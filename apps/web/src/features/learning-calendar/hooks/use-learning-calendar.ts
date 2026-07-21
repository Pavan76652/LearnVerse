import { useQuery } from '@tanstack/react-query';
import type { LearningCalendarView } from '@learnverse/types';
import { getLearningCalendar } from '../api/calendar-api';

export function useLearningCalendar(view: LearningCalendarView, anchor: string) {
  return useQuery({
    queryKey: ['learning-analytics', 'calendar', view, anchor],
    queryFn: () => getLearningCalendar({ view, anchor }),
  });
}
