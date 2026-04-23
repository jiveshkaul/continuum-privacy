import type { SQLiteDatabase } from 'expo-sqlite';
import { AppSettings, DEFAULT_SETTINGS } from '@/types/settings';

export async function getSetting<K extends keyof AppSettings>(
  db: SQLiteDatabase,
  key: K
): Promise<AppSettings[K]> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );
  if (!row) return DEFAULT_SETTINGS[key];
  try {
    return JSON.parse(row.value) as AppSettings[K];
  } catch {
    return row.value as AppSettings[K];
  }
}

export async function setSetting<K extends keyof AppSettings>(
  db: SQLiteDatabase,
  key: K,
  value: AppSettings[K]
): Promise<void> {
  const serialized = JSON.stringify(value);
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, serialized]
  );
}

export async function getAllSettings(db: SQLiteDatabase): Promise<AppSettings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings'
  );
  const result = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    try {
      (result as Record<string, unknown>)[row.key] = JSON.parse(row.value);
    } catch {
      (result as Record<string, unknown>)[row.key] = row.value;
    }
  }
  return result;
}
