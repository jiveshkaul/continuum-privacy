import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

interface CounterProps {
  value: number;
  label: string;
  color?: string;
}

function StatCounter({ value, label, color }: CounterProps) {
  const colors = useAppColors();

  return (
    <View style={[styles.counter, { backgroundColor: colors.surfaceAlt }]}>
      <Text style={[styles.value, { color: color ?? colors.tint }]}>
        {value > 0 ? `${value}${value >= 7 ? ' 🔥' : ''}` : '0'}
      </Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

interface StreakCounterProps {
  habitName: string;
  currentStreak: number;
  longestStreak: number;
  color: string;
}

export function StreakCounter({ habitName, currentStreak, longestStreak, color }: StreakCounterProps) {
  const colors = useAppColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.colorIndicator, { backgroundColor: color }]} />
      <Text style={[styles.habitName, { color: colors.text }]}>{habitName}</Text>
      <View style={styles.counters}>
        <StatCounter value={currentStreak} label="Current Streak" color={color} />
        <StatCounter value={longestStreak} label="Longest Streak" color={colors.textSecondary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  colorIndicator: {
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  habitName: {
    fontSize: 15,
    fontWeight: '600',
  },
  counters: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  counter: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    gap: 2,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    textAlign: 'center',
  },
});
