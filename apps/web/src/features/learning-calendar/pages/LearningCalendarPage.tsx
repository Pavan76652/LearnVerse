import { useEffect, useMemo, useState } from 'react';
import { Button, Container, Heading, Skeleton, Text } from '@learnverse/ui';
import type { LearningCalendarDay, LearningCalendarView } from '@learnverse/types';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { CalendarDayDetail } from '../components/CalendarDayDetail';
import { CalendarMonthGrid } from '../components/CalendarMonthGrid';
import { CalendarSummaryBar } from '../components/CalendarSummaryBar';
import { CalendarWeekView } from '../components/CalendarWeekView';
import { useLearningCalendar } from '../hooks/use-learning-calendar';
import { formatMonthLabel, shiftAnchor } from '../lib/calendar-utils';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function LearningCalendarPage() {
  useDocumentTitle('Learning Calendar');
  const [view, setView] = useState<LearningCalendarView>('month');
  const [anchor, setAnchor] = useState(todayKey);
  const [selectedDate, setSelectedDate] = useState<string | null>(todayKey());

  const query = useLearningCalendar(view, anchor);
  const data = query.data;
  const today = todayKey();

  useEffect(() => {
    if (!data?.days.length) return;
    const hasSelected = data.days.some((day) => day.date === selectedDate);
    if (!hasSelected) {
      const preferred =
        data.days.find((day) => day.date === today) ??
        data.days.find((day) => day.active) ??
        data.days[data.days.length - 1]!;
      setSelectedDate(preferred.date);
    }
  }, [data, selectedDate, today]);

  const selectedDay: LearningCalendarDay | null = useMemo(() => {
    if (!data || !selectedDate) return null;
    return data.days.find((day) => day.date === selectedDate) ?? null;
  }, [data, selectedDate]);

  const label = data ? formatMonthLabel(data.from, data.to) : '…';

  return (
    <Container className="space-y-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-sky-500/10 via-surface/80 to-emerald-500/10 p-6 shadow-sm backdrop-blur-xl sm:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-400/10"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <Heading level={1} className="flex items-center gap-2">
              <CalendarDays className="h-7 w-7 text-sky-500" aria-hidden />
              Learning Calendar
            </Heading>
            <Text className="mt-2 max-w-xl text-foreground-secondary">
              Track daily activity, lessons, XP, quizzes, practice, and streak days — week or month.
            </Text>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={view === 'week' ? 'secondary' : 'outline'}
              onClick={() => setView('week')}
            >
              Weekly
            </Button>
            <Button
              size="sm"
              variant={view === 'month' ? 'secondary' : 'outline'}
              onClick={() => setView('month')}
            >
              Monthly
            </Button>
          </div>
        </div>

        {data ? (
          <div className="relative mt-5">
            <CalendarSummaryBar
              totals={data.totals}
              streakCurrent={data.streakCurrent}
              streakLongest={data.streakLongest}
            />
          </div>
        ) : null}
      </motion.div>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="rounded-3xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-xl sm:p-6 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Previous period"
              onClick={() => setAnchor((prev) => shiftAnchor(prev, view, -1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Text className="text-center font-semibold tracking-tight">{label}</Text>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => setAnchor(today)}>
                Today
              </Button>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Next period"
                onClick={() => setAnchor((prev) => shiftAnchor(prev, view, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {query.isLoading ? (
            <div className="grid grid-cols-7 gap-2" role="status" aria-label="Loading calendar">
              {Array.from({ length: view === 'week' ? 7 : 35 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-xl" />
              ))}
            </div>
          ) : query.isError || !data ? (
            <Text className="text-foreground-muted">
              Could not load calendar activity. Try again in a moment.
            </Text>
          ) : view === 'week' ? (
            <CalendarWeekView
              days={data.days}
              selectedDate={selectedDate}
              today={today}
              onSelect={(day) => setSelectedDate(day.date)}
            />
          ) : (
            <CalendarMonthGrid
              days={data.days}
              selectedDate={selectedDate}
              today={today}
              onSelect={(day) => setSelectedDate(day.date)}
            />
          )}

          <div className="mt-4 flex flex-wrap gap-3 text-caption text-foreground-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-background-subtle dark:bg-white/10" /> Idle
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/35" /> Light
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70" /> Heavy
            </span>
            <span className="inline-flex items-center gap-1.5">Flame = streak day</span>
          </div>
        </section>

        <CalendarDayDetail day={selectedDay} className="xl:col-span-4" />
      </div>
    </Container>
  );
}
