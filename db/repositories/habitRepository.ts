import type { SQLiteDatabase } from 'expo-sqlite';
import { Habit, HabitFrequency } from '@/types/habit';

interface HabitRow {
  id: string;
  name: string;
  color: string;
  frequency: string;
  reminder_time: string | null;
  notification_id: string | null;
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function rowToHabit(row: HabitRow): Habit {
  return {
    ...row,
    frequency: JSON.parse(row.frequency) as HabitFrequency,
    is_active: row.is_active === 1,
  };
}

export async function getAllActiveHabits(db: SQLiteDatabase): Promise<Habit[]> {
  const rows = await db.getAllAsync<HabitRow>(
    'SELECT * FROM habits WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC'
  );
  return rows.map(rowToHabit);
}

export async function getHabitById(db: SQLiteDatabase, id: string): Promise<Habit | null> {
  const row = await db.getFirstAsync<HabitRow>('SELECT * FROM habits WHERE id = ?', [id]);
  return row ? rowToHabit(row) : null;
}

export async function createHabit(
  db: SQLiteDatabase,
  habit: Omit<Habit, 'created_at' | 'updated_at'>
): Promise<Habit> {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO habits (id, name, color, frequency, reminder_time, notification_id, sort_order, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      habit.id,
      habit.name,
      habit.color,
      JSON.stringify(habit.frequency),
      habit.reminder_time,
      habit.notification_id,
      habit.sort_order,
      habit.is_active ? 1 : 0,
      now,
      now,
    ]
  );
  return { ...habit, created_at: now, updated_at: now };
}

export async function updateHabit(
  db: SQLiteDatabase,
  id: string,
  updates: Partial<Omit<Habit, 'id' | 'created_at'>>
): Promise<void> {
  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.color !== undefined) { fields.push('color = ?'); values.push(updates.color); }
  if (updates.frequency !== undefined) { fields.push('frequency = ?'); values.push(JSON.stringify(updates.frequency)); }
  if (updates.reminder_time !== undefined) { fields.push('reminder_time = ?'); values.push(updates.reminder_time); }
  if (updates.notification_id !== undefined) { fields.push('notification_id = ?'); values.push(updates.notification_id); }
  if (updates.sort_order !== undefined) { fields.push('sort_order = ?'); values.push(updates.sort_order); }
  if (updates.is_active !== undefined) { fields.push('is_active = ?'); values.push(updates.is_active ? 1 : 0); }

  if (fields.length === 0) return;

  fields.push('updated_at = ?');
  values.push(now);
  values.push(id);

  await db.runAsync(`UPDATE habits SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteHabit(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM habits WHERE id = ?', [id]);
}

export async function softDeleteHabit(db: SQLiteDatabase, id: string): Promise<void> {
  const now = new Date().toISOString();
  await db.runAsync('UPDATE habits SET is_active = 0, updated_at = ? WHERE id = ?', [now, id]);
}
