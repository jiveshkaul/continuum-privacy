import React, { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import uuid from 'react-native-uuid';
import { GestureDetector } from 'react-native-gesture-handler';
import { MonthCalendar } from '@/components/calendar/MonthCalendar';
import { MonthPicker } from '@/components/calendar/MonthPicker';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useCalendar } from '@/hooks/use-calendar';
import { useHabits } from '@/hooks/use-habits';
import { useHabitContext } from '@/context/HabitContext';
import { useTabSwipe } from '@/hooks/use-tab-swipe';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { ThemedText } from '@/components/themed-text';
import { CalendarDay, CheckInStatus, Habit } from '@/types/habit';

const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

// ── Day Detail Bottom Sheet ───────────────────────────────────────────────────

interface DayDetailHabit {
  habit: Habit;
  status: CheckInStatus;
  entry_id: string | null;
}

function DayDetailSheet({
  day, liveHabits, onCheckIn, onUndo, onClose, colors,
}: {
  day: CalendarDay;
  liveHabits: DayDetailHabit[];
  onCheckIn: (habitId: string, date: string, status: CheckInStatus, entryId: string | null) => void;
  onUndo: (habitId: string, date: string, entryId: string) => void;
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}) {
  return (
    <View style={[sheetStyles.sheet, { backgroundColor: colors.surface }]}>
      <View style={sheetStyles.handle} />
      <Text style={[sheetStyles.dateTitle, { color: colors.text }]}>
        {formatDisplayDate(day.date)}
      </Text>

      {liveHabits.length === 0 ? (
        <Text style={[sheetStyles.empty, { color: colors.muted }]}>No habits yet</Text>
      ) : (
        <ScrollView style={sheetStyles.list} showsVerticalScrollIndicator={false}>
          {liveHabits.map(({ habit, status, entry_id }) => (
            <View key={habit.id} style={[sheetStyles.habitRow, { borderBottomColor: colors.border }]}>
              <View style={[sheetStyles.dot, { backgroundColor: habit.color }]} />
              <Text style={[sheetStyles.habitName, { color: colors.text }]} numberOfLines={1}>
                {habit.name}
              </Text>
              <View style={sheetStyles.actions}>
                <TouchableOpacity
                  style={[
                    sheetStyles.actionBtn,
                    {
                      backgroundColor: status === 'completed' ? colors.success : colors.surfaceAlt,
                      borderColor: status === 'completed' ? colors.success : colors.border,
                    },
                  ]}
                  onPress={() => {
                    if (status === 'completed' && entry_id) onUndo(habit.id, day.date, entry_id);
                    else onCheckIn(habit.id, day.date, 'completed', entry_id);
                  }}
                >
                  <Text style={[sheetStyles.actionIcon, { color: status === 'completed' ? '#fff' : colors.textSecondary }]}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    sheetStyles.actionBtn,
                    {
                      backgroundColor: status === 'missed' ? '#FF4D4F' : colors.surfaceAlt,
                      borderColor: status === 'missed' ? '#FF4D4F' : colors.border,
                    },
                  ]}
                  onPress={() => {
                    if (status === 'missed' && entry_id) onUndo(habit.id, day.date, entry_id);
                    else onCheckIn(habit.id, day.date, 'missed', entry_id);
                  }}
                >
                  <Text style={[sheetStyles.actionIcon, { color: status === 'missed' ? '#fff' : colors.textSecondary }]}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <TouchableOpacity style={sheetStyles.closeBtn} onPress={onClose}>
        <Text style={[sheetStyles.closeText, { color: colors.muted }]}>Close</Text>
      </TouchableOpacity>
    </View>
  );
}

const sheetStyles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.sm,
    maxHeight: '70%',
  },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#ccc', alignSelf: 'center', marginBottom: SPACING.sm },
  dateTitle: { fontSize: 17, fontWeight: '700', marginBottom: SPACING.md },
  empty: { fontSize: 14, textAlign: 'center', paddingVertical: SPACING.lg },
  list: { maxHeight: 320 },
  habitRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth, gap: SPACING.sm,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  habitName: { flex: 1, fontSize: 15, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: SPACING.xs },
  actionBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  actionIcon: { fontSize: 14, fontWeight: '700' },
  closeBtn: { alignItems: 'center', paddingTop: SPACING.md },
  closeText: { fontSize: 15 },
});

// ── Month Picker Modal ────────────────────────────────────────────────────────

function MonthPickerModal({
  visible, selectedMonth, onSelect, onClose, colors,
}: {
  visible: boolean;
  selectedMonth: number;
  onSelect: (m: number) => void;
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={pickerStyles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={[pickerStyles.card, { backgroundColor: colors.surface }]}>
          <Text style={[pickerStyles.title, { color: colors.text }]}>Select Month</Text>
          <View style={pickerStyles.grid}>
            {MONTHS_SHORT.map((m, i) => (
              <TouchableOpacity
                key={i}
                style={[pickerStyles.monthBtn, { backgroundColor: i === selectedMonth ? colors.tint : colors.surfaceAlt, borderColor: i === selectedMonth ? colors.tint : colors.border }]}
                onPress={() => { Haptics.selectionAsync(); onSelect(i); onClose(); }}
              >
                <Text style={[pickerStyles.monthBtnText, { color: i === selectedMonth ? '#fff' : colors.text }]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ── Year Picker Modal ─────────────────────────────────────────────────────────

function YearPickerModal({
  visible, selectedYear, onSelect, onClose, colors,
}: {
  visible: boolean;
  selectedYear: number;
  onSelect: (y: number) => void;
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}) {
  const years = useMemo(() => Array.from({ length: 11 }, (_, i) => selectedYear - 5 + i), [selectedYear]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={pickerStyles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={[pickerStyles.card, { backgroundColor: colors.surface }]}>
          <Text style={[pickerStyles.title, { color: colors.text }]}>Select Year</Text>
          <ScrollView style={pickerStyles.yearList} showsVerticalScrollIndicator={false}>
            {years.map((y) => (
              <TouchableOpacity
                key={y}
                style={[pickerStyles.yearItem, { backgroundColor: y === selectedYear ? colors.tint + '20' : 'transparent' }]}
                onPress={() => { Haptics.selectionAsync(); onSelect(y); onClose(); }}
              >
                <Text style={[pickerStyles.yearItemText, { color: y === selectedYear ? colors.tint : colors.text, fontWeight: y === selectedYear ? '700' : '400' }]}>
                  {y}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const pickerStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  card: {
    width: 300, borderRadius: BORDER_RADIUS.xl, padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 10,
  },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: SPACING.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  monthBtn: { width: 70, paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.md, borderWidth: 1, alignItems: 'center' },
  monthBtnText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  yearList: { maxHeight: 240 },
  yearItem: { paddingVertical: SPACING.sm + 2, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, alignItems: 'center' },
  yearItemText: { fontSize: 18 },
});

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const colors = useAppColors();
  const { checkIn, state: { entriesByDate } } = useHabitContext();
  const swipeGesture = useTabSwipe('/');

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const { weeks } = useCalendar(year, month);
  const { habits, loading } = useHabits();

  function prevMonth() {
    Haptics.selectionAsync();
    if (month === 0) { setYear((y) => y - 1); setMonth(11); }
    else setMonth((m) => m - 1);
  }
  function nextMonth() {
    Haptics.selectionAsync();
    if (month === 11) { setYear((y) => y + 1); setMonth(0); }
    else setMonth((m) => m + 1);
  }
  function prevYear() { Haptics.selectionAsync(); setYear((y) => y - 1); }
  function nextYear() { Haptics.selectionAsync(); setYear((y) => y + 1); }

  const handleCheckIn = useCallback(async (
    habitId: string, date: string, status: CheckInStatus, entryId: string | null,
  ) => {
    Haptics.notificationAsync(
      status === 'completed' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
    );
    await checkIn({ id: entryId ?? (uuid.v4() as string), habit_id: habitId, date, status });
  }, [checkIn]);

  const handleUndo = useCallback(async (habitId: string, date: string, entryId: string) => {
    await checkIn({ id: entryId, habit_id: habitId, date, status: 'pending' });
  }, [checkIn]);

  const liveHabits = useMemo<DayDetailHabit[]>(() => {
    if (!selectedDay) return [];
    const dayEntries = entriesByDate.get(selectedDay.date) ?? [];
    return habits.map((habit) => {
      const entry = dayEntries.find((e) => e.habit_id === habit.id);
      return { habit, status: (entry?.status ?? 'pending') as CheckInStatus, entry_id: entry?.id ?? null };
    });
  }, [selectedDay, entriesByDate, habits]);

  if (loading) return <LoadingSpinner />;

  return (
    <GestureDetector gesture={swipeGesture}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        {/* Settings icon — top right */}
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => router.navigate('/settings' as never)}
        >
          <IconSymbol name="gearshape" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Month picker (now fills the top) */}
        <MonthPicker
          year={year}
          month={month}
          onPrev={prevMonth}
          onNext={nextMonth}
          onPrevYear={prevYear}
          onNextYear={nextYear}
          onMonthTap={() => setShowMonthPicker(true)}
          onYearTap={() => setShowYearPicker(true)}
        />

        {/* Calendar */}
        <View style={styles.calendarArea}>
          <MonthCalendar weeks={weeks} onDayPress={setSelectedDay} />
          {habits.length === 0 && (
            <ThemedText style={[styles.emptyHint, { color: colors.muted }]}>
              Tap + to add your first habit
            </ThemedText>
          )}
        </View>

        {/* FAB — add habit */}
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.tint }]}
          onPress={() => router.push('/habit-form')}
          activeOpacity={0.85}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>

        {/* Day detail bottom sheet */}
        <Modal
          visible={selectedDay !== null}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectedDay(null)}
        >
          <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={() => setSelectedDay(null)} />
          {selectedDay && (
            <DayDetailSheet
              day={selectedDay}
              liveHabits={liveHabits}
              onCheckIn={handleCheckIn}
              onUndo={handleUndo}
              onClose={() => setSelectedDay(null)}
              colors={colors}
            />
          )}
        </Modal>

        <MonthPickerModal
          visible={showMonthPicker}
          selectedMonth={month}
          onSelect={setMonth}
          onClose={() => setShowMonthPicker(false)}
          colors={colors}
        />
        <YearPickerModal
          visible={showYearPicker}
          selectedYear={year}
          onSelect={setYear}
          onClose={() => setShowYearPicker(false)}
          colors={colors}
        />
      </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  settingsBtn: {
    position: 'absolute',
    top: 52,
    right: SPACING.md,
    zIndex: 10,
    padding: SPACING.xs,
  },
  calendarArea: { flex: 1 },
  emptyHint: {
    position: 'absolute',
    bottom: SPACING.lg,
    alignSelf: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: { color: '#fff', fontSize: 28, lineHeight: 32, fontWeight: '300' },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
});
