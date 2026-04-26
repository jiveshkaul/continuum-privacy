import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { CalendarDay } from '@/types/habit';
import { useAppColors } from '@/hooks/use-app-colors';

interface DayCellProps {
  day: CalendarDay;
  onDayPress?: (day: CalendarDay) => void;
  borderColor: string;
}

export function DayCell({ day, onDayPress, borderColor }: DayCellProps) {
  const colors = useAppColors();
  const habits = day.habits.slice(0, 4);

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

      {habits.length > 0 && (
        <View style={styles.strips}>
          {habits.map((h) => {
            const completed = h.status === 'completed';
            const missed    = h.status === 'missed';
            const bgAlpha   = completed ? 'FF' : missed ? '55' : '22';
            const textColor = completed ? '#fff' : h.habit.color;
            const textOpacity = completed ? 1 : missed ? 0.85 : 0.5;
            return (
              <View
                key={h.habit.id}
                style={[styles.strip, { backgroundColor: h.habit.color + bgAlpha }]}
              >
                <Text
                  style={[styles.stripLabel, { color: textColor, opacity: textOpacity }]}
                  numberOfLines={1}
                >
                  {h.habit.name}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingTop: 4,
    paddingHorizontal: 5,
    paddingBottom: 6,
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'left',
  },
  strips: {
    gap: 2,
  },
  strip: {
    borderRadius: 3,
    paddingHorizontal: 4,
    paddingVertical: 2,
    justifyContent: 'center',
  },
  stripLabel: {
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});
