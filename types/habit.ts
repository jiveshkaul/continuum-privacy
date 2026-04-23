export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type HabitFrequency =
  | { type: 'daily' }
  | { type: 'specific_days'; days: DayOfWeek[] }
  | { type: 'custom'; interval_days: number };

export type CheckInStatus = 'completed' | 'missed' | 'pending';

export interface Habit {
  id: string;
  name: string;
  color: string;
  frequency: HabitFrequency;
  reminder_time: string | null;
  notification_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HabitEntry {
  id: string;
  habit_id: string;
  date: string;
  status: CheckInStatus;
  created_at: string;
  updated_at: string;
}

export interface CalendarDay {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  habits: Array<{
    habit: Habit;
    status: CheckInStatus;
    entry_id: string | null;
  }>;
}

export type CalendarWeek = CalendarDay[];
