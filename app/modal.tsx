import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { AnimatedCheckmark } from '@/components/shared/AnimatedCheckmark';
import { StreakCelebration } from '@/components/shared/StreakCelebration';
import { useHabits } from '@/hooks/use-habits';
import { useHabitContext } from '@/context/HabitContext';
import { useStreak } from '@/hooks/use-streak';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { CheckInStatus } from '@/types/habit';
import uuid from 'react-native-uuid';

export default function CheckInModal() {
  const colors = useAppColors();
  const { habit_id, date } = useLocalSearchParams<{ habit_id: string; date: string }>();

  const { habits } = useHabits();
  const { checkIn, state } = useHabitContext();

  const habit = habits.find((h) => h.id === habit_id);
  const { currentStreak } = useStreak(habit_id ?? '');

  const existingEntry = habit_id && date
    ? (state.entriesByDate.get(date) ?? []).find((e) => e.habit_id === habit_id)
    : null;

  const [selected, setSelected] = useState<CheckInStatus | null>(existingEntry?.status ?? null);
  const [showCelebration, setShowCelebration] = useState(false);

  async function handleCheckIn(status: CheckInStatus) {
    if (!habit_id || !date) return;

    setSelected(status);

    if (status === 'completed') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (currentStreak >= 2) {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 1500);
      }
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    await checkIn({
      id: existingEntry?.id ?? (uuid.v4() as string),
      habit_id,
      date,
      status,
    });

    setTimeout(() => router.back(), 500);
  }

  if (!habit) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: colors.textSecondary }]}>✕</Text>
        </TouchableOpacity>

        <Animated.View entering={FadeInDown.delay(50).duration(300)} style={styles.content}>
          <View style={[styles.colorBadge, { backgroundColor: habit.color + '25' }]}>
            <View style={[styles.colorDot, { backgroundColor: habit.color }]} />
          </View>

          <Text style={[styles.habitName, { color: colors.text }]}>{habit.name}</Text>

          {currentStreak > 0 && (
            <Animated.View
              entering={FadeIn.delay(150).duration(250)}
              style={[styles.streakBadge, { backgroundColor: colors.surfaceAlt }]}
            >
              <Text style={[styles.streakText, { color: colors.textSecondary }]}>
                🔥 {currentStreak} day streak
              </Text>
            </Animated.View>
          )}

          <Text style={[styles.dateText, { color: colors.muted }]}>
            {formatDisplayDate(date)}
          </Text>
        </Animated.View>

        {selected === 'completed' ? (
          <Animated.View entering={FadeIn.duration(200)} style={styles.checkmarkContainer}>
            <AnimatedCheckmark color={colors.success} size={80} visible={selected === 'completed'} />
            <Text style={[styles.confirmedText, { color: colors.success }]}>Crushed It!</Text>
          </Animated.View>
        ) : selected === 'missed' ? (
          <Animated.View entering={FadeIn.duration(200)} style={styles.checkmarkContainer}>
            <Text style={styles.missedEmoji}>😔</Text>
            <Text style={[styles.confirmedText, { color: colors.danger }]}>Logged for Today</Text>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.delay(200).duration(300)} style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.crushedButton, { backgroundColor: colors.success }]}
              onPress={() => handleCheckIn('completed')}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonEmoji}>💪</Text>
              <Text style={styles.buttonText}>Crushed It!</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.notTodayButton,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
              onPress={() => handleCheckIn('missed')}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonEmoji}>😔</Text>
              <Text style={[styles.buttonTextAlt, { color: colors.textSecondary }]}>Not Today</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        <StreakCelebration visible={showCelebration} />
      </View>
    </SafeAreaView>
  );
}

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: SPACING.sm,
  },
  closeText: { fontSize: 18 },
  content: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
    gap: SPACING.sm,
  },
  colorBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  habitName: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  streakBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  streakText: { fontSize: 14, fontWeight: '600' },
  dateText: { fontSize: 14, marginTop: SPACING.xs },
  checkmarkContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  missedEmoji: { fontSize: 64 },
  confirmedText: { fontSize: 22, fontWeight: '700' },
  buttons: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md + 4,
    borderRadius: BORDER_RADIUS.xl,
    gap: SPACING.sm,
  },
  crushedButton: {},
  notTodayButton: {
    borderWidth: 1,
  },
  buttonEmoji: { fontSize: 24 },
  buttonText: { fontSize: 20, fontWeight: '700', color: '#fff' },
  buttonTextAlt: { fontSize: 20, fontWeight: '600' },
});
