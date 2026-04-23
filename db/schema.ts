export const CREATE_HABITS_TABLE = `
  CREATE TABLE IF NOT EXISTS habits (
    id              TEXT PRIMARY KEY NOT NULL,
    name            TEXT NOT NULL,
    color           TEXT NOT NULL DEFAULT '#6C9BCF',
    frequency       TEXT NOT NULL DEFAULT '{"type":"daily"}',
    reminder_time   TEXT,
    notification_id TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    is_active       INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL
  );
`;

export const CREATE_ENTRIES_TABLE = `
  CREATE TABLE IF NOT EXISTS habit_entries (
    id         TEXT PRIMARY KEY NOT NULL,
    habit_id   TEXT NOT NULL,
    date       TEXT NOT NULL,
    status     TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
    UNIQUE (habit_id, date)
  );
`;

export const CREATE_ENTRIES_DATE_INDEX = `
  CREATE INDEX IF NOT EXISTS idx_entries_date ON habit_entries(date);
`;

export const CREATE_ENTRIES_HABIT_INDEX = `
  CREATE INDEX IF NOT EXISTS idx_entries_habit_id ON habit_entries(habit_id);
`;

export const CREATE_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;
