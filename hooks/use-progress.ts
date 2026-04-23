import { useMemo } from 'react';
import { useHabitContext } from '@/context/HabitContext';

function getWeekDates(weeksAgo: number = 0): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayOfWeek = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - dayOfWeek - weeksAgo * 7);

  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${day}`);
  }
  return dates;
}

export function useProgress() {
  const { state } = useHabitContext();
  const { habits, entriesByDate } = state;

  const weeklyData = useMemo(() => {
    const dates = getWeekDates(0);
    return dates.map((date) => {
      const entries = entriesByDate.get(date) ?? [];
      const completed = entries.filter((e) => e.status === 'completed').length;
      const missed = entries.filter((e) => e.status === 'missed').length;
      const total = habits.length;
      return { date, completed, missed, total };
    });
  }, [habits, entriesByDate]);

  const thisWeekRate = useMemo(() => {
    const total = weeklyData.reduce((sum, d) => sum + d.total, 0);
    const completed = weeklyData.reduce((sum, d) => sum + d.completed, 0);
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [weeklyData]);

  const allTimeStats = useMemo(() => {
    let completed = 0;
    let total = 0;
    entriesByDate.forEach((entries) => {
      completed += entries.filter((e) => e.status === 'completed').length;
      total += entries.length;
    });
    return { completed, total, rate: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [entriesByDate]);

  return { weeklyData, thisWeekRate, allTimeStats };
}
