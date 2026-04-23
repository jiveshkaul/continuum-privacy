import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { getDatabase } from '@/db/database';
import {
  getAllActiveHabits,
  createHabit as dbCreateHabit,
  updateHabit as dbUpdateHabit,
  deleteHabit as dbDeleteHabit,
} from '@/db/repositories/habitRepository';
import {
  getEntriesByDateRange,
  upsertEntry as dbUpsertEntry,
} from '@/db/repositories/entryRepository';
import { Habit, HabitEntry } from '@/types/habit';

interface HabitState {
  habits: Habit[];
  entriesByDate: Map<string, HabitEntry[]>;
  loadedDateRange: [string, string] | null;
  loading: boolean;
  error: string | null;
}

type HabitAction =
  | { type: 'SET_HABITS'; payload: Habit[] }
  | { type: 'SET_ENTRIES'; payload: { range: [string, string]; entries: HabitEntry[] } }
  | { type: 'UPSERT_ENTRY'; payload: HabitEntry }
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'UPDATE_HABIT'; payload: Habit }
  | { type: 'DELETE_HABIT'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

function habitReducer(state: HabitState, action: HabitAction): HabitState {
  switch (action.type) {
    case 'SET_HABITS':
      return { ...state, habits: action.payload, loading: false };
    case 'SET_ENTRIES': {
      const map = new Map(state.entriesByDate);
      for (const entry of action.payload.entries) {
        const existing = map.get(entry.date) ?? [];
        const filtered = existing.filter((e) => e.habit_id !== entry.habit_id);
        map.set(entry.date, [...filtered, entry]);
      }
      return { ...state, entriesByDate: map, loadedDateRange: action.payload.range };
    }
    case 'UPSERT_ENTRY': {
      const map = new Map(state.entriesByDate);
      const date = action.payload.date;
      const existing = map.get(date) ?? [];
      const filtered = existing.filter((e) => e.habit_id !== action.payload.habit_id);
      map.set(date, [...filtered, action.payload]);
      return { ...state, entriesByDate: map };
    }
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.payload] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.payload.id ? action.payload : h)),
      };
    case 'DELETE_HABIT':
      return { ...state, habits: state.habits.filter((h) => h.id !== action.payload) };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

interface HabitContextValue {
  state: HabitState;
  loadEntriesForRange: (start: string, end: string) => Promise<void>;
  createHabit: (habit: Omit<Habit, 'created_at' | 'updated_at'>) => Promise<Habit>;
  updateHabit: (id: string, updates: Partial<Omit<Habit, 'id' | 'created_at'>>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  checkIn: (entry: Omit<HabitEntry, 'created_at' | 'updated_at'>) => Promise<HabitEntry>;
}

const HabitContext = createContext<HabitContextValue | null>(null);

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(habitReducer, {
    habits: [],
    entriesByDate: new Map(),
    loadedDateRange: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    (async () => {
      try {
        const db = await getDatabase();
        const habits = await getAllActiveHabits(db);
        dispatch({ type: 'SET_HABITS', payload: habits });
      } catch (e) {
        dispatch({ type: 'SET_ERROR', payload: String(e) });
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    })();
  }, []);

  async function loadEntriesForRange(start: string, end: string) {
    const db = await getDatabase();
    const entries = await getEntriesByDateRange(db, start, end);
    dispatch({ type: 'SET_ENTRIES', payload: { range: [start, end], entries } });
  }

  async function createHabit(habit: Omit<Habit, 'created_at' | 'updated_at'>): Promise<Habit> {
    const db = await getDatabase();
    const created = await dbCreateHabit(db, habit);
    dispatch({ type: 'ADD_HABIT', payload: created });
    return created;
  }

  async function updateHabit(
    id: string,
    updates: Partial<Omit<Habit, 'id' | 'created_at'>>
  ): Promise<void> {
    const db = await getDatabase();
    await dbUpdateHabit(db, id, updates);
    const existing = state.habits.find((h) => h.id === id);
    if (existing) {
      dispatch({ type: 'UPDATE_HABIT', payload: { ...existing, ...updates, updated_at: new Date().toISOString() } });
    }
  }

  async function deleteHabit(id: string): Promise<void> {
    const db = await getDatabase();
    await dbDeleteHabit(db, id);
    dispatch({ type: 'DELETE_HABIT', payload: id });
  }

  async function checkIn(
    entry: Omit<HabitEntry, 'created_at' | 'updated_at'>
  ): Promise<HabitEntry> {
    const db = await getDatabase();
    const saved = await dbUpsertEntry(db, entry);
    dispatch({ type: 'UPSERT_ENTRY', payload: saved });
    return saved;
  }

  return (
    <HabitContext.Provider
      value={{ state, loadEntriesForRange, createHabit, updateHabit, deleteHabit, checkIn }}
    >
      {children}
    </HabitContext.Provider>
  );
}

export function useHabitContext(): HabitContextValue {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabitContext must be used inside HabitProvider');
  return ctx;
}
