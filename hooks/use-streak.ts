import { useMemo } from 'react';
import { useHabitContext } from '@/context/HabitContext';

export function useStreak(habitId: string) {
  const { state } = useHabitContext();
  const { entriesByDate } = state;

  return useMemo(() => {
    const allEntries: Array<{ date: string; status: string }> = [];
    entriesByDate.forEach((entries) => {
      for (const e of entries) {
        if (e.habit_id === habitId) {
          allEntries.push({ date: e.date, status: e.status });
        }
      }
    });

    allEntries.sort((a, b) => a.date.localeCompare(b.date));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = allEntries.length - 1; i >= 0; i--) {
      const entry = allEntries[i];
      if (entry.status === 'completed') {
        if (i === allEntries.length - 1) {
          const entryDate = new Date(entry.date);
          const diffDays = Math.floor((today.getTime() - entryDate.getTime()) / 86400000);
          if (diffDays <= 1) {
            currentStreak = 1;
          } else {
            break;
          }
        } else {
          const nextDate = new Date(allEntries[i + 1].date);
          const thisDate = new Date(entry.date);
          const diff = Math.floor((nextDate.getTime() - thisDate.getTime()) / 86400000);
          if (diff === 1 && allEntries[i + 1].status === 'completed') {
            currentStreak++;
          } else {
            break;
          }
        }
      } else {
        break;
      }
    }

    for (const entry of allEntries) {
      if (entry.status === 'completed') {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    return { currentStreak, longestStreak };
  }, [habitId, entriesByDate]);
}
