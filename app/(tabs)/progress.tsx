import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useHabits } from '@/hooks/use-habits';
import { useHabitContext } from '@/context/HabitContext';
import { useStreak } from '@/hooks/use-streak';
import { useSharing } from '@/hooks/use-sharing';
import { useAppColors } from '@/hooks/use-app-colors';
import { YearHeatmap } from '@/components/progress/YearHeatmap';
import { ShareCard } from '@/components/shared/ShareCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { Habit } from '@/types/habit';

const SCREEN_WIDTH = Dimensions.get('window').width;

const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function toDateStrParts(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// ── Habit Stats ───────────────────────────────────────────────────────────────

interface StatsProps {
  habit: Habit;
  year: number;
}

function HabitStats({ habit, year }: StatsProps) {
  const colors = useAppColors();
  const { state: { entriesByDate } } = useHabitContext();
  const { longestStreak, currentStreak } = useStreak(habit.id);

  const { completed, totalDays } = useMemo(() => {
    const today = new Date();
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);
    // Count from habit creation date (not year start) so % reflects real usage
    const habitCreated = new Date(habit.created_at);
    const createdDay = new Date(habitCreated.getFullYear(), habitCreated.getMonth(), habitCreated.getDate());
    const start = createdDay > yearStart ? createdDay : yearStart;
    const end = today < yearEnd ? today : yearEnd;
    if (start > end) return { completed: 0, totalDays: 0 };
    const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
    const startStr = toDateStr(start);
    const endStr = toDateStr(end);
    let completed = 0;
    entriesByDate.forEach((entries, date) => {
      if (date >= startStr && date <= endStr) {
        const e = entries.find((e) => e.habit_id === habit.id);
        if (e?.status === 'completed') completed++;
      }
    });
    return { completed, totalDays };
  }, [habit.id, habit.created_at, year, entriesByDate]);

  const pct = totalDays > 0 ? Math.round((completed / totalDays) * 100) : 0;

  const motivMsg =
    pct >= 90 ? '🌟 Outstanding!' :
    pct >= 70 ? '💪 Crushing it!' :
    pct >= 50 ? '📈 On the rise' :
    pct >= 30 ? '🌱 Building up' :
    totalDays > 3 ? '🚀 Just launched' : '';

  return (
    <View style={styles.statsBlock}>
      {/* Name + motivational message */}
      <View style={styles.statsNameRow}>
        <Text style={[styles.habitNameLarge, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
          {habit.name}
        </Text>
        {!!motivMsg && (
          <Text style={[styles.motivMsg, { color: colors.tint }]}>{motivMsg}</Text>
        )}
      </View>

      {/* Stat badges */}
      <View style={styles.statBadges}>
        <View style={[styles.statBadge, { backgroundColor: habit.color + '18' }]}>
          <Text style={[styles.statBadgeValue, { color: habit.color }]}>{pct}%</Text>
          <Text style={[styles.statBadgeSub, { color: colors.muted }]}>{completed}/{totalDays}d</Text>
        </View>
        <View style={[styles.statBadge, { backgroundColor: currentStreak > 0 ? '#FF6B0018' : colors.surfaceAlt }]}>
          <Text style={styles.statBadgeEmoji}>{currentStreak > 0 ? '🔥' : '💤'}</Text>
          <Text style={[styles.statBadgeValue, { color: currentStreak > 0 ? '#FF6B00' : colors.muted }]}>
            {currentStreak}
          </Text>
          <Text style={[styles.statBadgeSub, { color: colors.muted }]}>streak</Text>
        </View>
        <View style={[styles.statBadge, { backgroundColor: longestStreak > 0 ? '#FFD70018' : colors.surfaceAlt }]}>
          <Text style={styles.statBadgeEmoji}>🏆</Text>
          <Text style={[styles.statBadgeValue, { color: longestStreak > 0 ? '#B8860B' : colors.muted }]}>
            {longestStreak}
          </Text>
          <Text style={[styles.statBadgeSub, { color: colors.muted }]}>best</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View
          style={[styles.progressFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: habit.color }]}
        />
      </View>
    </View>
  );
}

// ── Month Detail Modal ────────────────────────────────────────────────────────

function MonthDetailModal({
  visible, month, year, habitId, habitColor, entriesByDate, onClose, colors,
}: {
  visible: boolean;
  month: number;
  year: number;
  habitId: string;
  habitColor: string;
  entriesByDate: ReturnType<typeof useHabitContext>['state']['entriesByDate'];
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}) {
  const [detailMonth, setDetailMonth] = useState(month);
  const [detailYear, setDetailYear] = useState(year);

  useEffect(() => {
    if (visible) { setDetailMonth(month); setDetailYear(year); }
  }, [visible, month, year]);

  const todayStr = useMemo(() => toDateStr(new Date()), []);

  // Keep onClose ref fresh so PanResponder closure is never stale
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  // Animated translation for drag feedback
  const panY = useRef(new Animated.Value(0)).current;
  const panX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        (g.dy > 12 && Math.abs(g.dy) > Math.abs(g.dx)) ||
        (g.dx < -12 && Math.abs(g.dx) > Math.abs(g.dy)),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0 && Math.abs(g.dy) > Math.abs(g.dx)) {
          panY.setValue(g.dy * 0.55);
          panX.setValue(0);
        } else if (g.dx < 0 && Math.abs(g.dx) > Math.abs(g.dy)) {
          panX.setValue(g.dx * 0.55);
          panY.setValue(0);
        }
      },
      onPanResponderRelease: (_, g) => {
        const swipeDown = g.dy > 70 || g.vy > 0.6;
        const swipeLeft = g.dx < -70 || g.vx < -0.6;
        if (swipeDown || swipeLeft) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          panY.setValue(0);
          panX.setValue(0);
          onCloseRef.current();
        } else {
          Animated.parallel([
            Animated.spring(panY, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
            Animated.spring(panX, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
          ]).start();
        }
      },
    })
  ).current;

  const { days, stats } = useMemo(() => {
    const daysInMonth = new Date(detailYear, detailMonth + 1, 0).getDate();
    const firstDay = new Date(detailYear, detailMonth, 1).getDay();
    const cells: { dateStr: string | null; day: number | null }[] = Array(firstDay).fill({ dateStr: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ dateStr: toDateStrParts(detailYear, detailMonth, d), day: d });
    }
    while (cells.length % 7 !== 0) cells.push({ dateStr: null, day: null });

    let completed = 0, missed = 0, total = 0;
    cells.forEach(({ dateStr }) => {
      if (!dateStr || dateStr > todayStr) return;
      total++;
      const entry = (entriesByDate.get(dateStr) ?? []).find((e) => e.habit_id === habitId);
      if (entry?.status === 'completed') completed++;
      else if (entry?.status === 'missed') missed++;
    });

    return { days: cells, stats: { completed, missed, total } };
  }, [detailMonth, detailYear, habitId, entriesByDate, todayStr]);

  const SQ = Math.floor((SCREEN_WIDTH - SPACING.md * 2 - SPACING.xs * 6) / 7);

  function prevDetailMonth() {
    Haptics.selectionAsync();
    if (detailMonth === 0) { setDetailYear((y) => y - 1); setDetailMonth(11); }
    else setDetailMonth((m) => m - 1);
  }
  function nextDetailMonth() {
    Haptics.selectionAsync();
    if (detailMonth === 11) { setDetailYear((y) => y + 1); setDetailMonth(0); }
    else setDetailMonth((m) => m + 1);
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Animated.View
        style={[
          detailStyles.container,
          { backgroundColor: colors.background, transform: [{ translateX: panX }, { translateY: panY }] },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Drag handle — signals swipe-to-dismiss */}
        <View style={[detailStyles.handle, { backgroundColor: colors.border }]} />

        {/* Header */}
        <View style={[detailStyles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={prevDetailMonth} hitSlop={16} style={detailStyles.headerArrow}>
            <Text style={[detailStyles.headerArrowText, { color: colors.tint }]}>‹</Text>
          </TouchableOpacity>
          <View style={detailStyles.headerCenter}>
            <Text style={[detailStyles.headerMonth, { color: colors.text }]}>
              {MONTHS_FULL[detailMonth]}
            </Text>
            <Text style={[detailStyles.headerYear, { color: colors.textSecondary }]}>{detailYear}</Text>
          </View>
          <TouchableOpacity onPress={nextDetailMonth} hitSlop={16} style={detailStyles.headerArrow}>
            <Text style={[detailStyles.headerArrowText, { color: colors.tint }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={detailStyles.closeBtn}>
            <Text style={[detailStyles.closeText, { color: colors.muted }]}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={[detailStyles.statsBar, { backgroundColor: colors.surfaceAlt }]}>
          <View style={detailStyles.statItem}>
            <Text style={[detailStyles.statValue, { color: colors.success }]}>{stats.completed}</Text>
            <Text style={[detailStyles.statLabel, { color: colors.textSecondary }]}>Done</Text>
          </View>
          <View style={[detailStyles.statDivider, { backgroundColor: colors.border }]} />
          <View style={detailStyles.statItem}>
            <Text style={[detailStyles.statValue, { color: '#FF4D4F' }]}>{stats.missed}</Text>
            <Text style={[detailStyles.statLabel, { color: colors.textSecondary }]}>Missed</Text>
          </View>
          <View style={[detailStyles.statDivider, { backgroundColor: colors.border }]} />
          <View style={detailStyles.statItem}>
            <Text style={[detailStyles.statValue, { color: colors.text }]}>
              {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
            </Text>
            <Text style={[detailStyles.statLabel, { color: colors.textSecondary }]}>Rate</Text>
          </View>
        </View>

        {/* Calendar grid */}
        <View style={detailStyles.grid}>
          <View style={detailStyles.dayLabelsRow}>
            {(['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((l, i) => (
              <View key={i} style={[detailStyles.dayLabelCell, { width: SQ }]}>
                <Text style={[detailStyles.dayLabelText, { color: colors.textSecondary }]}>{l}</Text>
              </View>
            ))}
          </View>

          {Array.from({ length: Math.ceil(days.length / 7) }, (_, wi) => (
            <View key={wi} style={detailStyles.weekRow}>
              {days.slice(wi * 7, wi * 7 + 7).map(({ dateStr, day }, di) => {
                if (!dateStr) {
                  return <View key={di} style={[detailStyles.dayCell, { width: SQ, height: SQ }]} />;
                }
                const isFuture = dateStr > todayStr;
                const entry = (entriesByDate.get(dateStr) ?? []).find((e) => e.habit_id === habitId);
                const status = entry?.status ?? 'pending';

                let bg = colors.border;
                if (isFuture) bg = colors.surfaceAlt;
                else if (status === 'completed') bg = habitColor;
                else if (status === 'missed') bg = habitColor + '35';

                const isToday = dateStr === todayStr;

                return (
                  <View
                    key={di}
                    style={[
                      detailStyles.dayCell,
                      {
                        width: SQ, height: SQ, backgroundColor: bg,
                        borderRadius: SQ * 0.2,
                        borderWidth: isToday ? 2 : 0,
                        borderColor: isToday ? habitColor : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[
                      detailStyles.dayCellText,
                      { color: status === 'completed' ? '#fff' : colors.textSecondary, opacity: isFuture ? 0.3 : 1 },
                    ]}>
                      {day}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Legend */}
        <View style={detailStyles.legend}>
          <View style={detailStyles.legendItem}>
            <View style={[detailStyles.legendSq, { backgroundColor: habitColor }]} />
            <Text style={[detailStyles.legendText, { color: colors.textSecondary }]}>Done</Text>
          </View>
          <View style={detailStyles.legendItem}>
            <View style={[detailStyles.legendSq, { backgroundColor: habitColor + '35' }]} />
            <Text style={[detailStyles.legendText, { color: colors.textSecondary }]}>Missed</Text>
          </View>
          <View style={detailStyles.legendItem}>
            <View style={[detailStyles.legendSq, { backgroundColor: colors.border }]} />
            <Text style={[detailStyles.legendText, { color: colors.textSecondary }]}>No entry</Text>
          </View>
          <Text style={[detailStyles.swipeHint, { color: colors.muted }]}>Swipe ↓ or ← to close</Text>
        </View>
      </Animated.View>
    </Modal>
  );
}

const detailStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  headerArrow: { padding: SPACING.xs, width: 40, alignItems: 'center' },
  headerArrowText: { fontSize: 28, fontWeight: '400' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerMonth: { fontSize: 20, fontWeight: '700' },
  headerYear: { fontSize: 13, fontWeight: '500' },
  closeBtn: { padding: SPACING.xs, width: 40, alignItems: 'center' },
  closeText: { fontSize: 18 },
  statsBar: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, marginVertical: SPACING.xs },
  grid: { paddingHorizontal: SPACING.md, gap: SPACING.xs },
  dayLabelsRow: { flexDirection: 'row', gap: SPACING.xs, marginBottom: SPACING.xs },
  dayLabelCell: { alignItems: 'center' },
  dayLabelText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  weekRow: { flexDirection: 'row', gap: SPACING.xs },
  dayCell: { alignItems: 'center', justifyContent: 'center' },
  dayCellText: { fontSize: 11, fontWeight: '600' },
  legend: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendSq: { width: 12, height: 12, borderRadius: 3 },
  legendText: { fontSize: 12 },
  swipeHint: { fontSize: 11, marginLeft: 'auto' },
});

// ── Year Picker Modal ─────────────────────────────────────────────────────────

function YearPickerModal({
  visible, selectedYear, maxYear, onSelect, onClose, colors,
}: {
  visible: boolean;
  selectedYear: number;
  maxYear: number;
  onSelect: (y: number) => void;
  onClose: () => void;
  colors: ReturnType<typeof useAppColors>;
}) {
  const years = useMemo(() => Array.from({ length: 11 }, (_, i) => selectedYear - 5 + i).filter((y) => y <= maxYear), [selectedYear, maxYear]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={yearPickerStyles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={[yearPickerStyles.card, { backgroundColor: colors.surface }]}>
          <Text style={[yearPickerStyles.title, { color: colors.text }]}>Select Year</Text>
          <ScrollView showsVerticalScrollIndicator={false} style={yearPickerStyles.list}>
            {years.map((y) => (
              <TouchableOpacity
                key={y}
                style={[yearPickerStyles.item, { backgroundColor: y === selectedYear ? colors.tint + '20' : 'transparent' }]}
                onPress={() => { Haptics.selectionAsync(); onSelect(y); onClose(); }}
              >
                <Text style={[yearPickerStyles.itemText, { color: y === selectedYear ? colors.tint : colors.text, fontWeight: y === selectedYear ? '700' : '400' }]}>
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

const yearPickerStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  card: {
    width: 200, borderRadius: BORDER_RADIUS.xl, padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 10,
  },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: SPACING.md },
  list: { maxHeight: 240 },
  item: { paddingVertical: SPACING.sm + 2, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, alignItems: 'center' },
  itemText: { fontSize: 18 },
});

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function ProgressScreen() {
  const colors = useAppColors();
  const { habits, loading } = useHabits();
  const { state: { entriesByDate }, loadEntriesForRange } = useHabitContext();
  const { viewShotRef, captureAndShare } = useSharing();

  const currentYear = new Date().getFullYear();
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [year, setYear] = useState(currentYear);
  const [detailMonth, setDetailMonth] = useState(0);
  const [showMonthDetail, setShowMonthDetail] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const selectedHabit = habits.find((h) => h.id === selectedHabitId) ?? habits[0] ?? null;

  useEffect(() => {
    if (habits.length > 0 && !selectedHabitId) {
      setSelectedHabitId(habits[0].id);
    }
  }, [habits, selectedHabitId]);

  useEffect(() => {
    loadEntriesForRange(`${year}-01-01`, `${year}-12-31`);
  }, [year]);

  const { allTimeCompleted, allTimeRate } = useMemo(() => {
    let completed = 0, total = 0;
    entriesByDate.forEach((entries) => {
      completed += entries.filter((e) => e.status === 'completed').length;
      total += entries.length;
    });
    return { allTimeCompleted: completed, allTimeRate: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [entriesByDate]);

  const thisWeekRate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    let completed = 0, total = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = toDateStr(d);
      const entries = entriesByDate.get(dateStr) ?? [];
      completed += entries.filter((e) => e.status === 'completed').length;
      total += habits.length;
    }
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [entriesByDate, habits]);

  function handleMonthPress(month: number) {
    setDetailMonth(month);
    setShowMonthDetail(true);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      {habits.length === 0 ? (
        <EmptyState
          icon="📊"
          title="No data yet"
          subtitle="Create habits and start checking in to see your progress"
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Habit selector pills + share button */}
          <View style={styles.pillRowWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRowScroll} contentContainerStyle={styles.pillRow}>
              {habits.map((h) => {
                const active = h.id === selectedHabit?.id;
                return (
                  <TouchableOpacity
                    key={h.id}
                    style={[styles.pill, { backgroundColor: active ? h.color : colors.surfaceAlt, borderColor: active ? h.color : colors.border }]}
                    onPress={() => { Haptics.selectionAsync(); setSelectedHabitId(h.id); }}
                  >
                    <View style={[styles.pillDot, { backgroundColor: active ? '#fff' : h.color }]} />
                    <Text style={[styles.pillText, { color: active ? '#fff' : colors.text }]}>{h.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity onPress={captureAndShare} style={styles.shareBtn}>
              <IconSymbol name="square.and.arrow.up" size={22} color={colors.tint} />
            </TouchableOpacity>
          </View>

          {selectedHabit && (
            <>
              {/* Year navigator */}
              <View style={styles.statsContainer}>
                <View style={styles.yearNav}>
                  <TouchableOpacity
                    onPress={() => { Haptics.selectionAsync(); setYear((y) => y - 1); }}
                    style={styles.yearArrow}
                  >
                    <Text style={[styles.yearArrowText, { color: colors.tint }]}>‹</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setShowYearPicker(true)} hitSlop={8}>
                    <Text style={[styles.yearValue, { color: colors.tint }]}>{year}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => { Haptics.selectionAsync(); setYear((y) => y + 1); }}
                    disabled={year >= currentYear}
                    style={styles.yearArrow}
                  >
                    <Text style={[styles.yearArrowText, { color: year >= currentYear ? colors.border : colors.tint }]}>›</Text>
                  </TouchableOpacity>
                </View>
                <HabitStats habit={selectedHabit} year={year} />
              </View>

              {/* Year heatmap */}
              <View style={styles.heatmapContainer}>
                <YearHeatmap
                  year={year}
                  habitId={selectedHabit.id}
                  habitColor={selectedHabit.color}
                  entriesByDate={entriesByDate}
                  onMonthPress={handleMonthPress}
                />
              </View>

              {/* Legend */}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSq, { backgroundColor: selectedHabit.color }]} />
                  <Text style={[styles.legendText, { color: colors.textSecondary }]}>Done</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSq, { backgroundColor: selectedHabit.color + '35' }]} />
                  <Text style={[styles.legendText, { color: colors.textSecondary }]}>Missed</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSq, { backgroundColor: colors.border }]} />
                  <Text style={[styles.legendText, { color: colors.textSecondary }]}>No entry</Text>
                </View>
              </View>
            </>
          )}

          {/* Share card */}
          <View style={styles.shareCardWrap}>
            <ShareCard
              ref={viewShotRef}
              weekRate={thisWeekRate}
              allTimeRate={allTimeRate}
              totalCompleted={allTimeCompleted}
              habitCount={habits.length}
            />
          </View>
        </ScrollView>
      )}

      {/* Month detail modal */}
      {selectedHabit && (
        <MonthDetailModal
          visible={showMonthDetail}
          month={detailMonth}
          year={year}
          habitId={selectedHabit.id}
          habitColor={selectedHabit.color}
          entriesByDate={entriesByDate}
          onClose={() => setShowMonthDetail(false)}
          colors={colors}
        />
      )}

      {/* Year picker */}
      <YearPickerModal
        visible={showYearPicker}
        selectedYear={year}
        maxYear={currentYear}
        onSelect={setYear}
        onClose={() => setShowYearPicker(false)}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: SPACING.xl },

  pillRowWrap: { flexDirection: 'row', alignItems: 'center', paddingRight: SPACING.md },
  pillRowScroll: { flex: 1 },
  pillRow: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, gap: SPACING.sm },
  shareBtn: { padding: SPACING.xs },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.full, borderWidth: 1, gap: 6,
  },
  pillDot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { fontSize: 14, fontWeight: '600' },

  statsContainer: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md, gap: SPACING.sm },
  yearNav: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  yearArrow: { padding: 2 },
  yearArrowText: { fontSize: 22, fontWeight: '400', lineHeight: 26 },
  yearValue: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },

  // Redesigned HabitStats styles
  statsBlock: { gap: SPACING.sm },
  statsNameRow: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.sm, flexWrap: 'wrap' },
  habitNameLarge: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, flexShrink: 1 },
  motivMsg: { fontSize: 12, fontWeight: '700' },
  statBadges: { flexDirection: 'row', gap: SPACING.sm },
  statBadge: { flex: 1, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.sm, alignItems: 'center', gap: 1 },
  statBadgeEmoji: { fontSize: 14 },
  statBadgeValue: { fontSize: 18, fontWeight: '800' },
  statBadgeSub: { fontSize: 10, fontWeight: '500' },
  progressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },

  heatmapContainer: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },

  legend: { flexDirection: 'row', gap: SPACING.md, paddingHorizontal: SPACING.md, paddingBottom: SPACING.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendSq: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontSize: 11 },

  shareCardWrap: { alignItems: 'center', paddingTop: SPACING.sm, paddingBottom: SPACING.md },
});
