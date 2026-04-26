import { useEffect, useMemo } from 'react';
import { useHabitContext } from '@/context/HabitContext';
import { CalendarDay, CalendarWeek, CheckInStatus, Habit } from '@/types/habit';

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayString(): string {
  const now = new Date();
  return formatDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function isScheduledForDate(habit: Habit, date: Date): boolean {
  const { frequency } = habit;
  if (frequency.type === 'daily') return true;
  if (frequency.type === 'specific_days') {
    return frequency.days.includes(date.getDay() as 0|1|2|3|4|5|6);
  }
  if (frequency.type === 'custom') {
    const created = new Date(habit.created_at);
    created.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    const daysDiff = Math.round((target.getTime() - created.getTime()) / 86400000);
    return daysDiff >= 0 && daysDiff % frequency.interval_days === 0;
  }
  return true;
}

export function useCalendar(year: number, month: number) {
  const { state, loadEntriesForRange } = useHabitContext();
  const { habits, entriesByDate } = state;

  const { startDate, endDate } = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const start = new Date(year, month, 1 - startOffset);

    const lastDay = new Date(year, month + 1, 0);
    const endOffset = 6 - lastDay.getDay();
    const end = new Date(year, month + 1, endOffset);

    return {
      startDate: formatDate(start.getFullYear(), start.getMonth(), start.getDate()),
      endDate: formatDate(end.getFullYear(), end.getMonth(), end.getDate()),
    };
  }, [year, month]);

  useEffect(() => {
    loadEntriesForRange(startDate, endDate);
  }, [startDate, endDate]);

  const weeks: CalendarWeek[] = useMemo(() => {
    const today = getTodayString();
    const days: CalendarDay[] = [];

    const startParts = startDate.split('-').map(Number);
    const endParts = endDate.split('-').map(Number);
    const current = new Date(startParts[0], startParts[1] - 1, startParts[2]);
    const end = new Date(endParts[0], endParts[1] - 1, endParts[2]);

    while (current <= end) {
      const y = current.getFullYear();
      const m = current.getMonth();
      const d = current.getDate();
      const dateStr = formatDate(y, m, d);
      const isCurrentMonth = m === month;
      const entries = entriesByDate.get(dateStr) ?? [];

      const habitStatuses = habits
        .filter((habit) => {
          const entry = entries.find((e) => e.habit_id === habit.id);
          return isScheduledForDate(habit, current) || entry != null;
        })
        .map((habit) => {
          const entry = entries.find((e) => e.habit_id === habit.id);
          return {
            habit,
            status: (entry?.status ?? 'pending') as CheckInStatus,
            entry_id: entry?.id ?? null,
          };
        });

      days.push({
        date: dateStr,
        dayNumber: d,
        isCurrentMonth,
        isToday: dateStr === today,
        habits: habitStatuses,
      });

      current.setDate(current.getDate() + 1);
    }

    const result: CalendarWeek[] = [];
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [year, month, habits, entriesByDate, startDate, endDate]);

  return { weeks, startDate, endDate };
}
