import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { HabitFrequency, DayOfWeek } from '@/types/habit';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface HabitFrequencyPickerProps {
  value: HabitFrequency;
  onChange: (freq: HabitFrequency) => void;
}

export function HabitFrequencyPicker({ value, onChange }: HabitFrequencyPickerProps) {
  const colors = useAppColors();

  const types: { key: HabitFrequency['type']; label: string }[] = [
    { key: 'daily', label: 'Daily' },
    { key: 'specific_days', label: 'Specific Days' },
    { key: 'custom', label: 'Every N Days' },
  ];

  const selectedDays =
    value.type === 'specific_days' ? value.days : [];

  const intervalDays =
    value.type === 'custom' ? value.interval_days : 2;

  function toggleDay(day: DayOfWeek) {
    const current = value.type === 'specific_days' ? value.days : [];
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort((a, b) => a - b);
    onChange({ type: 'specific_days', days: next as DayOfWeek[] });
  }

  return (
    <View style={styles.container}>
      <View style={[styles.segmentRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
        {types.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[
              styles.segment,
              value.type === t.key && { backgroundColor: colors.tint },
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              if (t.key === 'daily') onChange({ type: 'daily' });
              else if (t.key === 'specific_days') onChange({ type: 'specific_days', days: [1, 2, 3, 4, 5] });
              else onChange({ type: 'custom', interval_days: 2 });
            }}
          >
            <Text
              style={[
                styles.segmentText,
                { color: value.type === t.key ? '#fff' : colors.textSecondary },
              ]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {value.type === 'specific_days' && (
        <View style={styles.daysRow}>
          {DAY_LABELS.map((label, i) => {
            const day = i as DayOfWeek;
            const active = selectedDays.includes(day);
            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.dayToggle,
                  {
                    backgroundColor: active ? colors.tint : colors.surfaceAlt,
                    borderColor: active ? colors.tint : colors.border,
                  },
                ]}
                onPress={() => { Haptics.selectionAsync(); toggleDay(day); }}
              >
                <Text style={[styles.dayLabel, { color: active ? '#fff' : colors.textSecondary }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {value.type === 'custom' && (
        <View style={styles.intervalRow}>
          <TouchableOpacity
            style={[styles.stepBtn, { borderColor: colors.border }]}
            onPress={() => { Haptics.selectionAsync(); onChange({ type: 'custom', interval_days: Math.max(1, intervalDays - 1) }); }}
          >
            <Text style={[styles.stepBtnText, { color: colors.tint }]}>−</Text>
          </TouchableOpacity>
          <Text style={[styles.intervalLabel, { color: colors.text }]}>
            Every {intervalDays} day{intervalDays !== 1 ? 's' : ''}
          </Text>
          <TouchableOpacity
            style={[styles.stepBtn, { borderColor: colors.border }]}
            onPress={() => { Haptics.selectionAsync(); onChange({ type: 'custom', interval_days: Math.min(30, intervalDays + 1) }); }}
          >
            <Text style={[styles.stepBtnText, { color: colors.tint }]}>+</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  segmentRow: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  segmentText: { fontSize: 12, fontWeight: '600' },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
  },
  dayToggle: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: { fontSize: 12, fontWeight: '600' },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 22, lineHeight: 26, fontWeight: '400' },
  intervalLabel: { fontSize: 15, fontWeight: '600', minWidth: 120, textAlign: 'center' },
});
