import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { HabitColorPicker } from '@/components/habits/HabitColorPicker';
import { HabitFrequencyPicker } from '@/components/habits/HabitFrequencyPicker';
import { HabitTimePicker } from '@/components/habits/HabitTimePicker';
import { useHabits } from '@/hooks/use-habits';
import { useNotifications } from '@/hooks/use-notifications';
import { useHabitContext } from '@/context/HabitContext';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { DEFAULT_HABIT_COLOR } from '@/constants/habitColors';
import { HabitFrequency } from '@/types/habit';
import { useAppColors } from '@/hooks/use-app-colors';

export default function HabitFormScreen() {
  const colors = useAppColors();
  const { habit_id } = useLocalSearchParams<{ habit_id?: string }>();

  const { habits, addHabit, editHabit } = useHabits();
  const { updateHabit } = useHabitContext();
  const { scheduleHabitReminder, cancelHabitReminder } = useNotifications();

  const existing = habits.find((h) => h.id === habit_id);
  const isEditing = !!existing;

  const [name, setName] = useState(existing?.name ?? '');
  const [color, setColor] = useState(existing?.color ?? DEFAULT_HABIT_COLOR);
  const [frequency, setFrequency] = useState<HabitFrequency>(
    existing?.frequency ?? { type: 'daily' }
  );
  const [reminderTime, setReminderTime] = useState<string | null>(existing?.reminder_time ?? null);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    try {
      if (isEditing && existing) {
        let notifId = existing.notification_id;

        if (existing.notification_id && existing.reminder_time !== reminderTime) {
          await cancelHabitReminder(existing.notification_id);
          notifId = null;
        }

        if (reminderTime && reminderTime !== existing.reminder_time) {
          notifId = await scheduleHabitReminder(name.trim(), reminderTime);
        }

        await editHabit(existing.id, {
          name: name.trim(),
          color,
          frequency,
          reminder_time: reminderTime,
        });

        if (notifId !== existing.notification_id) {
          await updateHabit(existing.id, { notification_id: notifId });
        }
      } else {
        const habit = await addHabit({ name: name.trim(), color, frequency, reminder_time: reminderTime });

        if (reminderTime) {
          const notifId = await scheduleHabitReminder(name.trim(), reminderTime);
          if (notifId) {
            await updateHabit(habit.id, { notification_id: notifId });
          }
        }
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Could not save habit. Please try again.');
      console.error('Save habit error:', e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.tint }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {isEditing ? 'Edit Habit' : 'New Habit'}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave || saving}
            style={[styles.saveBtn, { backgroundColor: canSave ? colors.tint : colors.surfaceAlt }]}
          >
            <Text style={[styles.saveText, { color: canSave ? '#fff' : colors.muted }]}>
              {saving ? 'Saving…' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>HABIT NAME</Text>
            <TextInput
              style={[
                styles.nameInput,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              value={name}
              onChangeText={(t) => setName(t.slice(0, 40))}
              placeholder="e.g. Morning Run"
              placeholderTextColor={colors.muted}
              maxLength={40}
              returnKeyType="done"
              autoFocus={!isEditing}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>COLOR</Text>
            <HabitColorPicker selectedColor={color} onSelect={setColor} />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>FREQUENCY</Text>
            <HabitFrequencyPicker value={frequency} onChange={setFrequency} />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>REMINDER</Text>
            <HabitTimePicker value={reminderTime} onChange={setReminderTime} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  cancelBtn: { padding: SPACING.xs },
  cancelText: { fontSize: 16 },
  saveBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.md,
  },
  saveText: { fontSize: 15, fontWeight: '600' },
  scrollContent: { padding: SPACING.md, gap: SPACING.lg },
  section: { gap: SPACING.sm },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  nameInput: {
    fontSize: 16,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
});
