import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import uuid from 'react-native-uuid';
import { useHabits } from '@/hooks/use-habits';
import { useHabitContext } from '@/context/HabitContext';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { Habit, CheckInStatus } from '@/types/habit';

// ── Date helpers ─────────────────────────────────────────────────────────────

function toDateStr(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function shiftDate(base: string, days: number): string {
  const [y, m, d] = base.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toDateStr(date);
}

function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function getDayLabel(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return 'Today';
  if (dateStr === shiftDate(todayStr, 1)) return 'Tomorrow';
  if (dateStr === shiftDate(todayStr, -1)) return 'Yesterday';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric',
  });
}

// ── Time-of-day grouping ──────────────────────────────────────────────────────

type TimeGroup = 'Morning' | 'Afternoon' | 'Tonight' | 'Anytime';
const TIME_GROUPS: TimeGroup[] = ['Morning', 'Afternoon', 'Tonight', 'Anytime'];

function getTimeGroup(reminder_time: string | null): TimeGroup {
  if (!reminder_time) return 'Anytime';
  const h = parseInt(reminder_time.split(':')[0], 10);
  if (h < 12) return 'Morning';
  if (h < 18) return 'Afternoon';
  return 'Tonight';
}

function formatDisplayTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
}

// ── Status circle component ──────────────────────────────────────────────────

function StatusCircle({ status, color }: { status: CheckInStatus; color: string }) {
  if (status === 'completed') {
    return (
      <View style={[styles.statusCircle, { backgroundColor: color }]}>
        <Text style={styles.statusIcon}>✓</Text>
      </View>
    );
  }
  if (status === 'missed') {
    return (
      <View style={[styles.statusCircle, { backgroundColor: '#FF4D4F' }]}>
        <Text style={styles.statusIcon}>✕</Text>
      </View>
    );
  }
  return <View style={[styles.statusCircleEmpty, { borderColor: color + '80' }]} />;
}

// ── Habit row ────────────────────────────────────────────────────────────────

interface HabitRowProps {
  habit: Habit;
  status: CheckInStatus;
  onPress: () => void;
  onLongPress: () => void;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  surfaceColor: string;
}

function HabitRow({ habit, status, onPress, onLongPress, borderColor, textColor, mutedColor, surfaceColor }: HabitRowProps) {
  const scale = useRef(new Animated.Value(1)).current;

  function onPressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  }
  function onPressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  }

  return (
    <TouchableOpacity onPress={onPress} onLongPress={onLongPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
      <Animated.View
        style={[
          styles.habitRow,
          { borderBottomColor: borderColor, backgroundColor: surfaceColor, transform: [{ scale }] },
        ]}
      >
        <View style={[styles.colorDot, { backgroundColor: habit.color }]} />
        <View style={styles.habitInfo}>
          <Text style={[styles.habitName, { color: textColor }]}>{habit.name}</Text>
          {habit.reminder_time && (
            <Text style={[styles.habitTime, { color: mutedColor }]}>
              {formatDisplayTime(habit.reminder_time)}
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={onPress} style={styles.statusTap}>
          <StatusCircle status={status} color={habit.color} />
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ── Action bottom sheet ───────────────────────────────────────────────────────

interface ActionSheetProps {
  habit: Habit | null;
  status: CheckInStatus;
  onAction: (status: CheckInStatus) => void;
  onUndo: () => void;
  onEdit: () => void;
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}

function ActionSheet({ habit, status, onAction, onUndo, onEdit, onClose, colors }: ActionSheetProps) {
  if (!habit) return null;
  const isChecked = status !== 'pending';

  return (
    <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
      <View style={styles.sheetHandle} />
      <View style={styles.sheetHeader}>
        <View style={[styles.sheetDot, { backgroundColor: habit.color }]} />
        <Text style={[styles.sheetTitle, { color: colors.text }]}>{habit.name}</Text>
      </View>

      {isChecked ? (
        <>
          <View style={[styles.statusDisplay, {
            backgroundColor: status === 'completed' ? colors.success + '18' : '#FF4D4F18',
          }]}>
            <Text style={[styles.statusDisplayText, {
              color: status === 'completed' ? colors.success : '#FF4D4F',
            }]}>
              {status === 'completed' ? '💪 Crushed It!' : '😔 Not Today'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.sheetBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
            onPress={onUndo}
          >
            <Text style={[styles.sheetBtnText, { color: colors.text }]}>↩  Undo Check-in</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sheetBtn, { backgroundColor: status === 'completed' ? '#FF4D4F18' : colors.success + '18', borderColor: 'transparent' }]}
            onPress={() => onAction(status === 'completed' ? 'missed' : 'completed')}
          >
            <Text style={[styles.sheetBtnText, { color: status === 'completed' ? '#FF4D4F' : colors.success }]}>
              {status === 'completed' ? '😔  Change to Not Today' : '💪  Change to Crushed It!'}
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TouchableOpacity
            style={[styles.sheetBtn, styles.sheetBtnCrushed, { backgroundColor: colors.success }]}
            onPress={() => onAction('completed')}
          >
            <Text style={styles.sheetBtnTextLight}>💪  Crushed It!</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sheetBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
            onPress={() => onAction('missed')}
          >
            <Text style={[styles.sheetBtnText, { color: colors.textSecondary }]}>😔  Not Today</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        style={[styles.sheetBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
        onPress={onEdit}
      >
        <Text style={[styles.sheetBtnText, { color: colors.text }]}>✏️  Edit Habit</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.sheetCancel} onPress={onClose}>
        <Text style={[styles.sheetCancelText, { color: colors.muted }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function HabitsScreen() {
  const colors = useAppColors();
  const scheme = useAppColorScheme();
  const today = useMemo(() => toDateStr(new Date()), []);

  const [selectedDate, setSelectedDate] = useState(today);
  const [actionHabit, setActionHabit] = useState<Habit | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { habits, removeHabit } = useHabits();
  const { state: { entriesByDate }, loadEntriesForRange, checkIn } = useHabitContext();

  useEffect(() => {
    loadEntriesForRange(shiftDate(today, -60), shiftDate(today, 30));
  }, [today]);

  const entries = useMemo(
    () => entriesByDate.get(selectedDate) ?? [],
    [entriesByDate, selectedDate]
  );

  const groups = useMemo(
    () =>
      TIME_GROUPS.map((group) => ({
        label: group,
        habits: habits.filter((h) => getTimeGroup(h.reminder_time) === group),
      })).filter((g) => g.habits.length > 0),
    [habits]
  );

  const actionEntry = useMemo(
    () => entries.find((e) => e.habit_id === actionHabit?.id),
    [entries, actionHabit]
  );
  const actionStatus: CheckInStatus = actionEntry?.status ?? 'pending';

  const handleAction = useCallback(
    async (status: CheckInStatus) => {
      if (!actionHabit) return;
      await Haptics.notificationAsync(
        status === 'completed'
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning
      );
      await checkIn({
        id: actionEntry?.id ?? (uuid.v4() as string),
        habit_id: actionHabit.id,
        date: selectedDate,
        status,
      });
      setActionHabit(null);
    },
    [actionHabit, actionEntry, selectedDate, checkIn]
  );

  const handleUndo = useCallback(async () => {
    if (!actionHabit || !actionEntry) return;
    await checkIn({ ...actionEntry, status: 'pending' });
    setActionHabit(null);
  }, [actionHabit, actionEntry, checkIn]);

  const handleLongPress = useCallback((habit: Habit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(habit.name, undefined, [
      {
        text: 'Edit',
        onPress: () => router.push({ pathname: '/habit-form', params: { habit_id: habit.id } }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete Habit', `Delete "${habit.name}"? This also removes all history.`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => removeHabit(habit.id) },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [removeHabit]);

  function handleMoreMenu() {
    const options: { text: string; onPress?: () => void; style?: 'cancel' | 'destructive' }[] = [
      { text: 'Add New Habit', onPress: () => router.push('/habit-form') },
    ];
    if (habits.length > 0) {
      options.push({
        text: 'Edit a Habit',
        onPress: () => {
          Alert.alert('Select Habit to Edit', undefined, [
            ...habits.map((h) => ({
              text: h.name,
              onPress: () => router.push({ pathname: '/habit-form', params: { habit_id: h.id } }),
            })),
            { text: 'Cancel', style: 'cancel' as const },
          ]);
        },
      });
      options.push({
        text: 'Delete a Habit',
        style: 'destructive' as const,
        onPress: () => {
          Alert.alert('Select Habit to Delete', undefined, [
            ...habits.map((h) => ({
              text: h.name,
              style: 'destructive' as const,
              onPress: () =>
                Alert.alert('Delete Habit', `Delete "${h.name}"? This also removes all history.`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => removeHabit(h.id) },
                ]),
            })),
            { text: 'Cancel', style: 'cancel' as const },
          ]);
        },
      });
    }
    options.push({ text: 'Cancel', style: 'cancel' as const });
    Alert.alert('Habits', undefined, options);
  }

  const dayLabel = getDayLabel(selectedDate, today);

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header: ··· menu only */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.menuBtn, { backgroundColor: colors.surface }]}
          onPress={handleMoreMenu}
        >
          <Text style={[styles.dotsText, { color: colors.text }]}>···</Text>
        </TouchableOpacity>
      </View>

      {/* Day navigator: ‹  Today  › */}
      <View style={styles.dayNav}>
        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); setSelectedDate((d) => shiftDate(d, -1)); }}
          style={styles.navArrowBtn}
          hitSlop={8}
        >
          <Text style={[styles.navArrow, { color: colors.tint }]}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dayLabelTap}
          onPress={() => setShowDatePicker(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.dayTitle, { color: colors.tint }]} numberOfLines={1} adjustsFontSizeToFit>
            {dayLabel}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); setSelectedDate((d) => shiftDate(d, 1)); }}
          style={styles.navArrowBtn}
          hitSlop={8}
        >
          <Text style={[styles.navArrow, { color: colors.tint }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Inline date picker */}
      {showDatePicker && (
        <DateTimePicker
          value={parseDateStr(selectedDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          themeVariant={scheme}
          onChange={(_, date) => {
            if (Platform.OS === 'android') setShowDatePicker(false);
            if (date) setSelectedDate(toDateStr(date));
          }}
          style={styles.datePicker}
        />
      )}
      {showDatePicker && Platform.OS === 'ios' && (
        <TouchableOpacity
          style={[styles.datePickerDone, { backgroundColor: colors.tint }]}
          onPress={() => setShowDatePicker(false)}
        >
          <Text style={styles.datePickerDoneText}>Done</Text>
        </TouchableOpacity>
      )}

      {/* Content */}
      {!showDatePicker && (
        habits.length === 0 ? (
          <View style={styles.emptyCenter}>
            <Text style={[styles.emptyText, { color: colors.muted }]}>No habits yet</Text>
            <Text style={[styles.emptySubText, { color: colors.muted }]}>Tap + to add your first habit</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {groups.map((group) => (
              <View key={group.label}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{group.label}</Text>
                  <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                </View>
                {group.habits.map((habit) => {
                  const entry = entries.find((e) => e.habit_id === habit.id);
                  const status: CheckInStatus = entry?.status ?? 'pending';
                  return (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      status={status}
                      onPress={() => setActionHabit(habit)}
                      onLongPress={() => handleLongPress(habit)}
                      borderColor={colors.border}
                      textColor={colors.text}
                      mutedColor={colors.muted}
                      surfaceColor={colors.surface}
                    />
                  );
                })}
              </View>
            ))}
            {entries.filter((e) => e.status !== 'pending').length === 0 && (
              <Text style={[styles.noCheckIns, { color: colors.muted }]}>
                Tap a habit to log today's progress
              </Text>
            )}
          </ScrollView>
        )
      )}

      {/* FAB */}
      {!showDatePicker && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.tint }]}
          onPress={() => router.push('/habit-form')}
          activeOpacity={0.85}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      )}

      {/* Action bottom sheet */}
      <Modal
        visible={actionHabit !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setActionHabit(null)}
      >
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={() => setActionHabit(null)}
        />
        <ActionSheet
          habit={actionHabit}
          status={actionStatus}
          onAction={handleAction}
          onUndo={handleUndo}
          onEdit={() => {
            const id = actionHabit?.id;
            setActionHabit(null);
            if (id) router.push({ pathname: '/habit-form', params: { habit_id: id } });
          }}
          onClose={() => setActionHabit(null)}
          colors={colors}
        />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsText: { fontSize: 18, fontWeight: '700', letterSpacing: 2 },

  // Day navigator
  dayNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  navArrowBtn: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  navArrow: {
    fontSize: 44,
    fontWeight: '300',
    lineHeight: 52,
  },
  dayLabelTap: {
    flex: 1,
    paddingHorizontal: SPACING.xs,
  },
  dayTitle: {
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: -2,
    lineHeight: 56,
  },

  // Date picker
  datePicker: {
    marginHorizontal: SPACING.md,
  },
  datePickerDone: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  datePickerDoneText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  // Scroll
  scrollContent: { paddingBottom: 100 },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  sectionLabel: { fontSize: 14, fontWeight: '600', minWidth: 72 },
  sectionLine: { flex: 1, height: StyleSheet.hairlineWidth },

  // Habit row
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: SPACING.sm,
  },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 16, fontWeight: '500' },
  habitTime: { fontSize: 12, marginTop: 2 },
  statusTap: { padding: 4 },

  // Status circle
  statusCircle: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  statusCircleEmpty: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 1.5,
  },
  statusIcon: { color: '#fff', fontSize: 13, fontWeight: '700' },

  // Empty
  emptyCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.xs },
  emptyText: { fontSize: 18, fontWeight: '600' },
  emptySubText: { fontSize: 14 },
  noCheckIns: { textAlign: 'center', fontSize: 13, marginTop: SPACING.xl, paddingHorizontal: SPACING.xl },

  // FAB
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: { color: '#fff', fontSize: 28, lineHeight: 32, fontWeight: '300' },

  // Modal overlay
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },

  // Action sheet
  sheet: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.sm,
    gap: SPACING.sm,
  },
  sheetHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: '#ccc', alignSelf: 'center', marginBottom: SPACING.sm,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingBottom: SPACING.sm },
  sheetDot: { width: 12, height: 12, borderRadius: 6 },
  sheetTitle: { fontSize: 18, fontWeight: '700' },
  statusDisplay: { borderRadius: BORDER_RADIUS.md, padding: SPACING.md, alignItems: 'center' },
  statusDisplayText: { fontSize: 17, fontWeight: '700' },
  sheetBtn: {
    borderRadius: BORDER_RADIUS.lg, borderWidth: 1,
    paddingVertical: SPACING.md, alignItems: 'center',
  },
  sheetBtnCrushed: { borderWidth: 0 },
  sheetBtnText: { fontSize: 16, fontWeight: '600' },
  sheetBtnTextLight: { fontSize: 16, fontWeight: '700', color: '#fff' },
  sheetCancel: { paddingVertical: SPACING.sm, alignItems: 'center', marginTop: SPACING.xs },
  sheetCancelText: { fontSize: 15 },
});
