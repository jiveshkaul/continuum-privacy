import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Habit, HabitFrequency } from '@/types/habit';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

function frequencyLabel(freq: HabitFrequency): string {
  if (freq.type === 'daily') return 'Every day';
  if (freq.type === 'specific_days') {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return freq.days.map((d) => names[d]).join(', ');
  }
  return `Every ${freq.interval_days} days`;
}

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export function HabitCard({ habit, onEdit, onDelete }: HabitCardProps) {
  const colors = useAppColors();
  const swipeableRef = useRef<Swipeable>(null);

  function renderRightActions(progress: Animated.AnimatedInterpolation<number>) {
    const translateX = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [80, 0],
    });
    return (
      <Animated.View style={[styles.deleteAction, { transform: [{ translateX }] }]}>
        <TouchableOpacity
          style={[styles.deleteBtn, { backgroundColor: colors.danger }]}
          onPress={() => {
            swipeableRef.current?.close();
            onDelete(habit.id);
          }}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => onEdit(habit)}
        activeOpacity={0.7}
      >
        <View style={[styles.colorBar, { backgroundColor: habit.color }]} />
        <View style={styles.content}>
          <Text style={[styles.name, { color: colors.text }]}>{habit.name}</Text>
          <Text style={[styles.frequency, { color: colors.textSecondary }]}>
            {frequencyLabel(habit.frequency)}
          </Text>
        </View>
        {habit.reminder_time && (
          <View style={[styles.reminderBadge, { backgroundColor: colors.tint + '20' }]}>
            <Text style={[styles.reminderText, { color: colors.tint }]}>
              🔔 {formatDisplayTime(habit.reminder_time)}
            </Text>
          </View>
        )}
        <Text style={[styles.chevron, { color: colors.muted }]}>›</Text>
      </TouchableOpacity>
    </Swipeable>
  );
}

function formatDisplayTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  colorBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  name: { fontSize: 16, fontWeight: '600' },
  frequency: { fontSize: 13, marginTop: 2 },
  reminderBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
  },
  reminderText: { fontSize: 11, fontWeight: '600' },
  chevron: { fontSize: 22, paddingRight: SPACING.sm },
  deleteAction: {
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    marginRight: SPACING.md,
  },
  deleteBtn: {
    width: 72,
    height: '100%' as any,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
  },
  deleteText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
