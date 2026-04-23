import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { HabitDot } from './HabitDot';
import { CalendarDay } from '@/types/habit';
import { useAppColors } from '@/hooks/use-app-colors';

interface DayCellProps {
  day: CalendarDay;
  onDayPress?: (day: CalendarDay) => void;
  borderColor: string;
}

export function DayCell({ day, onDayPress, borderColor }: DayCellProps) {
  const colors = useAppColors();

  return (
    <TouchableOpacity
      style={[
        styles.wrapper,
        {
          borderRightWidth: 1,
          borderBottomWidth: 1,
          borderColor,
          backgroundColor: day.isToday ? colors.tint + '18' : 'transparent',
          opacity: day.isCurrentMonth ? 1 : 0.25,
        },
      ]}
      onPress={() => { Haptics.selectionAsync(); onDayPress?.(day); }}
      activeOpacity={day.isCurrentMonth ? 0.65 : 1}
      disabled={!day.isCurrentMonth}
    >
      <Text
        style={[
          styles.dateText,
          {
            color: day.isToday ? colors.tint : day.isCurrentMonth ? colors.text : colors.muted,
            fontWeight: day.isToday ? '700' : '500',
          },
        ]}
      >
        {day.dayNumber}
      </Text>

      {day.habits.length > 0 && (
        <View style={styles.dotsContainer}>
          {day.habits.slice(0, 4).map((h, i) => (
            <HabitDot key={h.habit.id} color={h.habit.color} status={h.status} size={7} index={i} />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingTop: 4,
    paddingHorizontal: 4,
    paddingBottom: 4,
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'left',
  },
  dotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    alignSelf: 'flex-start',
  },
});
