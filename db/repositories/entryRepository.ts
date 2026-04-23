import type { SQLiteDatabase } from 'expo-sqlite';
import { HabitEntry, CheckInStatus } from '@/types/habit';

export async function getEntriesByDateRange(
  db: SQLiteDatabase,
  startDate: string,
  endDate: string
): Promise<HabitEntry[]> {
  return db.getAllAsync<HabitEntry>(
    'SELECT * FROM habit_entries WHERE date >= ? AND date <= ? ORDER BY date ASC',
    [startDate, endDate]
  );
}

export async function getEntriesForHabit(
  db: SQLiteDatabase,
  habitId: string
): Promise<HabitEntry[]> {
  return db.getAllAsync<HabitEntry>(
    'SELECT * FROM habit_entries WHERE habit_id = ? ORDER BY date ASC',
    [habitId]
  );
}

export async function upsertEntry(
  db: SQLiteDatabase,
  entry: Omit<HabitEntry, 'created_at' | 'updated_at'>
): Promise<HabitEntry> {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO habit_entries (id, habit_id, date, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(habit_id, date) DO UPDATE SET
       id = excluded.id,
       status = excluded.status,
       updated_at = excluded.updated_at`,
    [entry.id, entry.habit_id, entry.date, entry.status, now, now]
  );
  return { ...entry, created_at: now, updated_at: now };
}

export async function getEntryForDate(
  db: SQLiteDatabase,
  habitId: string,
  date: string
): Promise<HabitEntry | null> {
  return db.getFirstAsync<HabitEntry>(
    'SELECT * FROM habit_entries WHERE habit_id = ? AND date = ?',
    [habitId, date]
  );
}

export async function deleteEntriesForHabit(
  db: SQLiteDatabase,
  habitId: string
): Promise<void> {
  await db.runAsync('DELETE FROM habit_entries WHERE habit_id = ?', [habitId]);
}

export async function getCompletionCountByDate(
  db: SQLiteDatabase,
  startDate: string,
  endDate: string
): Promise<Array<{ date: string; completed: number; missed: number }>> {
  return db.getAllAsync(
    `SELECT date,
       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
       SUM(CASE WHEN status = 'missed' THEN 1 ELSE 0 END) as missed
     FROM habit_entries
     WHERE date >= ? AND date <= ?
     GROUP BY date
     ORDER BY date ASC`,
    [startDate, endDate]
  );
}
