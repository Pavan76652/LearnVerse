import type { LearningCalendarDay } from '@learnverse/types';
import { Text } from '@learnverse/ui';
import { CalendarDayCell } from './CalendarDayCell';
import { padMonthGrid, weekdayLabels } from '../lib/calendar-utils';

export interface CalendarMonthGridProps {
  days: LearningCalendarDay[];
  selectedDate: string | null;
  today: string;
  onSelect: (day: LearningCalendarDay) => void;
}

/** Reusable month grid (Mon–Sun). */
export function CalendarMonthGrid({
  days,
  selectedDate,
  today,
  onSelect,
}: CalendarMonthGridProps) {
  const cells = padMonthGrid(days);
  const labels = weekdayLabels();

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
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
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {cells.map((day, index) => (
          <CalendarDayCell
            key={day?.date ?? `empty-${index}`}
            day={day}
            index={index}
            selected={Boolean(day && day.date === selectedDate)}
            isToday={Boolean(day && day.date === today)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
