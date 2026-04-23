import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { DayCell } from './DayCell';
import { CalendarDay, CalendarWeek } from '@/types/habit';
import { useAppColors } from '@/hooks/use-app-colors';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'TH', 'F', 'S'];

interface MonthCalendarProps {
  weeks: CalendarWeek[];
  onDayPress?: (day: CalendarDay) => void;
}

export function MonthCalendar({ weeks, onDayPress }: MonthCalendarProps) {
  const colors = useAppColors();

  return (
    <View style={styles.outer}>
      <View style={[styles.dayLabels, { borderColor: colors.border }]}>
        {DAY_LABELS.map((label, i) => (
          <View key={i} style={[styles.dayLabelCell, { borderRightWidth: i < 6 ? 1 : 0, borderColor: colors.border }]}>
            <Text style={[styles.dayLabelText, { color: colors.textSecondary }]}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.grid, { borderTopWidth: 1, borderLeftWidth: 1, borderColor: colors.border }]}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.week}>
            {week.map((day) => (
              <DayCell key={day.date} day={day} onDayPress={onDayPress} borderColor={colors.border} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  dayLabels: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  dayLabelCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayLabelText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  grid: {
    flex: 1,
  },
  week: {
    flex: 1,
    flexDirection: 'row',
  },
});
