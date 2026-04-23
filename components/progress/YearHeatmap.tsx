import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { HabitEntry } from '@/types/habit';

const SCREEN_WIDTH = Dimensions.get('window').width;
const H_PAD = 16;
const COL_GAP = 8;
const COLS = 3;
const MONTH_WIDTH = (SCREEN_WIDTH - H_PAD * 2 - COL_GAP * (COLS - 1)) / COLS;
const SQ_GAP = 2;
const SQ_SIZE = Math.floor((MONTH_WIDTH - SQ_GAP * 6) / 7);

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDateStr(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

interface MiniMonthProps {
  year: number;
  month: number;
  entriesMap: Map<string, 'completed' | 'missed' | 'pending'>;
  color: string;
  todayStr: string;
  onPress?: (month: number, year: number) => void;
}

function MiniMonth({ year, month, entriesMap, color, todayStr, onPress }: MiniMonthProps) {
  const colors = useAppColors();

  const weeks = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateStr(year, month, d));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    const result: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) result.push(cells.slice(i, i + 7));
    return result;
  }, [year, month]);

  return (
    <TouchableOpacity
      style={styles.miniMonth}
      onPress={() => onPress?.(month, year)}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <Text style={[styles.monthLabel, { color: colors.text }]}>{MONTH_LABELS[month]}</Text>
      <View style={styles.monthGrid}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.weekRow}>
            {week.map((dateStr, di) => {
              if (!dateStr) {
                return <View key={di} style={styles.sqEmpty} />;
              }
              const isFuture = dateStr > todayStr;
              const status = entriesMap.get(dateStr) ?? 'pending';
              let bg: string;
              if (isFuture) {
                bg = colors.surfaceAlt;
              } else if (status === 'completed') {
                bg = color;
              } else if (status === 'missed') {
                bg = color + '35';
              } else {
                bg = colors.border;
              }
              return (
                <View
                  key={di}
                  style={[styles.sq, { backgroundColor: bg, borderRadius: SQ_SIZE * 0.2 }]}
                />
              );
            })}
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

interface YearHeatmapProps {
  year: number;
  habitId: string;
  habitColor: string;
  entriesByDate: Map<string, HabitEntry[]>;
  onMonthPress?: (month: number, year: number) => void;
}

export function YearHeatmap({ year, habitId, habitColor, entriesByDate, onMonthPress }: YearHeatmapProps) {
  const todayStr = useMemo(() => {
    const now = new Date();
    return toDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const entriesMap = useMemo(() => {
    const map = new Map<string, 'completed' | 'missed' | 'pending'>();
    entriesByDate.forEach((entries, date) => {
      const entry = entries.find((e) => e.habit_id === habitId);
      if (entry) map.set(date, entry.status as 'completed' | 'missed' | 'pending');
    });
    return map;
  }, [entriesByDate, habitId]);

  const rows: number[][] = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]];

  return (
    <View style={styles.container}>
      {rows.map((row, ri) => (
        <View key={ri} style={styles.monthRow}>
          {row.map((month) => (
            <MiniMonth
              key={month}
              year={year}
              month={month}
              entriesMap={entriesMap}
              color={habitColor}
              todayStr={todayStr}
              onPress={onMonthPress}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: COL_GAP * 2 },
  monthRow: {
    flexDirection: 'row',
    gap: COL_GAP,
  },
  miniMonth: {
    width: MONTH_WIDTH,
    gap: 4,
  },
  monthLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  monthGrid: { gap: SQ_GAP },
  weekRow: {
    flexDirection: 'row',
    gap: SQ_GAP,
  },
  sq: {
    width: SQ_SIZE,
    height: SQ_SIZE,
  },
  sqEmpty: {
    width: SQ_SIZE,
    height: SQ_SIZE,
  },
});
