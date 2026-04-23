import { useCallback } from 'react';
import uuid from 'react-native-uuid';
import { useHabitContext } from '@/context/HabitContext';
import { DEFAULT_HABIT_COLOR } from '@/constants/habitColors';
import { Habit, HabitFrequency } from '@/types/habit';

export function useHabits() {
  const { state, createHabit, updateHabit, deleteHabit } = useHabitContext();
  const { habits, loading } = state;

  const addHabit = useCallback(
    async (params: {
      name: string;
      color?: string;
      frequency?: HabitFrequency;
      reminder_time?: string | null;
    }): Promise<Habit> => {
      const activeCount = habits.filter((h) => h.is_active).length;
      return createHabit({
        id: uuid.v4() as string,
        name: params.name.trim(),
        color: params.color ?? DEFAULT_HABIT_COLOR,
        frequency: params.frequency ?? { type: 'daily' },
        reminder_time: params.reminder_time ?? null,
        notification_id: null,
        sort_order: activeCount,
        is_active: true,
      });
    },
    [habits, createHabit]
  );

  const editHabit = useCallback(
    async (
      id: string,
      updates: Partial<Pick<Habit, 'name' | 'color' | 'frequency' | 'reminder_time'>>
    ) => {
      return updateHabit(id, updates);
    },
    [updateHabit]
  );

  const removeHabit = useCallback(
    async (id: string) => {
      return deleteHabit(id);
    },
    [deleteHabit]
  );

  return { habits, loading, addHabit, editHabit, removeHabit };
}
