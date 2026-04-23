import type { SQLiteDatabase } from 'expo-sqlite';
import {
  CREATE_ENTRIES_DATE_INDEX,
  CREATE_ENTRIES_HABIT_INDEX,
  CREATE_ENTRIES_TABLE,
  CREATE_HABITS_TABLE,
  CREATE_SETTINGS_TABLE,
} from '../schema';

export async function migration001(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(CREATE_HABITS_TABLE);
  await db.execAsync(CREATE_ENTRIES_TABLE);
  await db.execAsync(CREATE_ENTRIES_DATE_INDEX);
  await db.execAsync(CREATE_ENTRIES_HABIT_INDEX);
  await db.execAsync(CREATE_SETTINGS_TABLE);
}
