import * as SQLite from 'expo-sqlite';
import { migration001 } from './migrations/001_initial';

const DB_NAME = 'habitplanner.db';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync(DB_NAME);
  await runMigrations(_db);
  return _db;
}

async function tableExists(db: SQLite.SQLiteDatabase, name: string): Promise<boolean> {
  const row = await db.getFirstAsync<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type='table' AND name=?`,
    [name]
  );
  return !!row;
}

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  // Check actual table existence — user_version alone can't be trusted if a
  // previous transaction rolled back after the PRAGMA was set.
  const habitsReady = await tableExists(db, 'habits');

  if (!habitsReady) {
    // Run without a transaction: all statements use CREATE TABLE/INDEX IF NOT
    // EXISTS so they are safe to re-run and don't need atomicity here.
    await migration001(db);
  }

  // Always ensure user_version reflects current schema.
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((result?.user_version ?? 0) < 1) {
    await db.execAsync('PRAGMA user_version = 1');
  }
}
