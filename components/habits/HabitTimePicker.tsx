import React, { useState } from 'react';
import { Platform, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';

interface HabitTimePickerProps {
  value: string | null;
  onChange: (time: string | null) => void;
}

function parseTime(timeStr: string): Date {
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function formatTime(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function formatDisplay(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

export function HabitTimePicker({ value, onChange }: HabitTimePickerProps) {
  const scheme = useAppColorScheme();
  const colors = useAppColors();
  const [showPicker, setShowPicker] = useState(false);

  const enabled = value !== null;
  const pickerDate = value ? parseTime(value) : new Date();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: colors.text }]}>Daily Reminder</Text>
        <Switch
          value={enabled}
          onValueChange={(v) => {
            if (v) {
              onChange('09:00');
            } else {
              onChange(null);
              setShowPicker(false);
            }
          }}
          trackColor={{ false: colors.border, true: colors.tint + '80' }}
          thumbColor={enabled ? colors.tint : colors.muted}
        />
      </View>

      {enabled && (
        <TouchableOpacity
          style={[styles.timeButton, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
          onPress={() => setShowPicker(!showPicker)}
        >
          <Text style={[styles.timeText, { color: colors.tint }]}>
            {formatDisplay(value!)}
          </Text>
        </TouchableOpacity>
      )}

      {enabled && showPicker && (
        <DateTimePicker
          value={pickerDate}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, date) => {
            if (Platform.OS === 'android') setShowPicker(false);
            if (date) onChange(formatTime(date));
          }}
          themeVariant={scheme}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: 15, fontWeight: '500' },
  timeButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
  },
  timeText: { fontSize: 16, fontWeight: '600' },
});
