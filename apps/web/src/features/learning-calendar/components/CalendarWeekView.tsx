import type { LearningCalendarDay } from '@learnverse/types';
import { Text } from '@learnverse/ui';
import { CalendarDayCell } from './CalendarDayCell';
import { weekdayLabels } from '../lib/calendar-utils';

export interface CalendarWeekViewProps {
  days: LearningCalendarDay[];
  selectedDate: string | null;
  today: string;
  onSelect: (day: LearningCalendarDay) => void;
}

/** Reusable week strip (7 days). */
export function CalendarWeekView({
  days,
  selectedDate,
  today,
  onSelect,
}: CalendarWeekViewProps) {
  const labels = weekdayLabels();

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-2 sm:gap-3">
        {labels.map((label) => (
          <Text
            key={label}
            size="caption"
            className="text-center font-semibold uppercase tracking-wide text-foreground-muted"
          >
            {label}
          </Text>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2 sm:gap-3">
        {days.map((day, index) => (
          <CalendarDayCell
            key={day.date}
            day={day}
            index={index}
            selected={day.date === selectedDate}
            isToday={day.date === today}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
