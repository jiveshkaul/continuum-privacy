import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_BAR_HEIGHT = 120;

interface DayData {
  date: string;
  completed: number;
  missed: number;
  total: number;
}

interface BarProps {
  data: DayData;
  maxTotal: number;
  index: number;
}

function Bar({ data, maxTotal, index }: BarProps) {
  const colors = useAppColors();

  const completedHeight = useSharedValue(0);
  const missedHeight = useSharedValue(0);

  const completedTarget = maxTotal > 0 ? (data.completed / maxTotal) * MAX_BAR_HEIGHT : 0;
  const missedTarget = maxTotal > 0 ? (data.missed / maxTotal) * MAX_BAR_HEIGHT : 0;

  useEffect(() => {
    const delay = index * 60;
    setTimeout(() => {
      completedHeight.value = withSpring(completedTarget, { damping: 14, stiffness: 100 });
      missedHeight.value = withSpring(missedTarget, { damping: 14, stiffness: 100 });
    }, delay);
  }, [completedTarget, missedTarget, completedHeight, missedHeight, index]);

  const completedStyle = useAnimatedStyle(() => ({ height: completedHeight.value }));
  const missedStyle = useAnimatedStyle(() => ({ height: missedHeight.value }));

  const dayDate = new Date(data.date + 'T12:00:00');
  const dayLabel = DAY_LABELS[dayDate.getDay()];
  const isToday = data.date === getTodayString();

  return (
    <View style={styles.barColumn}>
      <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
        <View style={styles.barStack}>
          <Animated.View
            style={[
              styles.barSegment,
              completedStyle,
              { backgroundColor: colors.success },
            ]}
          />
          <Animated.View
            style={[
              styles.barSegment,
              missedStyle,
              { backgroundColor: colors.danger + '60' },
            ]}
          />
        </View>
      </View>
      <Text
        style={[
          styles.dayLabel,
          { color: isToday ? colors.tint : colors.textSecondary },
          isToday && { fontWeight: '700' },
        ]}
      >
        {dayLabel}
      </Text>
      {(data.completed > 0 || data.missed > 0) && (
        <Text style={[styles.countLabel, { color: colors.textSecondary }]}>
          {data.completed}/{data.total}
        </Text>
      )}
    </View>
  );
}

function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

interface WeeklyBarChartProps {
  data: DayData[];
}

export function WeeklyBarChart({ data }: WeeklyBarChartProps) {
  const colors = useAppColors();
  const maxTotal = Math.max(...data.map((d) => d.total), 1);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger + '60' }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Missed</Text>
        </View>
      </View>
      <View style={styles.bars}>
        {data.map((d, i) => (
          <Bar key={d.date} data={d} maxTotal={maxTotal} index={i} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  legend: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12 },
  bars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: MAX_BAR_HEIGHT + 40,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barTrack: {
    width: 28,
    height: MAX_BAR_HEIGHT,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barStack: {
    width: '100%',
    flexDirection: 'column-reverse',
  },
  barSegment: {
    width: '100%',
    borderRadius: BORDER_RADIUS.sm,
  },
  dayLabel: { fontSize: 10, fontWeight: '500' },
  countLabel: { fontSize: 9 },
});
