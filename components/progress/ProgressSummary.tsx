import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

interface StatCardProps {
  label: string;
  value: string;
  color?: string;
}

function StatCard({ label, value, color }: StatCardProps) {
  const colors = useAppColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.value, { color: color ?? colors.tint }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

interface ProgressSummaryProps {
  thisWeekRate: number;
  allTimeRate: number;
  allTimeCompleted: number;
}

export function ProgressSummary({ thisWeekRate, allTimeRate, allTimeCompleted }: ProgressSummaryProps) {
  return (
    <View style={styles.row}>
      <StatCard label="This Week" value={`${thisWeekRate}%`} />
      <StatCard label="All Time" value={`${allTimeRate}%`} />
      <StatCard label="Total Done" value={String(allTimeCompleted)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  card: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.sm,
    alignItems: 'center',
    gap: 2,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    textAlign: 'center',
  },
});
