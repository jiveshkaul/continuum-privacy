import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SPACING } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import * as Haptics from 'expo-haptics';

const MONTH_ABBREVS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const SCREEN_WIDTH = Dimensions.get('window').width;

interface MonthPickerProps {
  year: number;
  month: number;
  onPrev: () => void;
  onNext: () => void;
  onPrevYear?: () => void;
  onNextYear?: () => void;
  onMonthTap?: () => void;
  onYearTap?: () => void;
}

export function MonthPicker({
  year, month, onPrev, onNext,
  onPrevYear, onNextYear, onMonthTap, onYearTap,
}: MonthPickerProps) {
  const colors = useAppColors();

  const tap = (fn?: () => void) => () => { Haptics.selectionAsync(); fn?.(); };

  return (
    <View style={styles.container}>
      {/* Month row: ‹  MONTH  › */}
      <View style={styles.monthRow}>
        <TouchableOpacity onPress={tap(onPrev)} hitSlop={20} style={styles.monthArrowBtn}>
          <Text style={[styles.monthArrow, { color: colors.tint }]}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onMonthTap ? tap(onMonthTap) : undefined}
          style={styles.monthTap}
          activeOpacity={onMonthTap ? 0.6 : 1}
        >
          <Text
            style={[styles.monthText, { color: colors.tint }]}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {MONTH_ABBREVS[month]}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={tap(onNext)} hitSlop={20} style={styles.monthArrowBtn}>
          <Text style={[styles.monthArrow, { color: colors.tint }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Year row: ‹  YEAR  › */}
      <View style={styles.yearRow}>
        <TouchableOpacity onPress={onPrevYear ? tap(onPrevYear) : undefined} hitSlop={16} style={styles.navButton}>
          <Text style={[styles.navArrow, { color: onPrevYear ? colors.tint : colors.border }]}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onYearTap ? tap(onYearTap) : undefined}
          hitSlop={8}
          activeOpacity={onYearTap ? 0.6 : 1}
        >
          <Text style={[styles.yearText, { color: colors.textSecondary }]}>{year}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onNextYear ? tap(onNextYear) : undefined} hitSlop={16} style={styles.navButton}>
          <Text style={[styles.navArrow, { color: onNextYear ? colors.tint : colors.border }]}>›</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthArrowBtn: {
    paddingHorizontal: 2,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrow: {
    fontSize: 48,
    fontWeight: '300',
    lineHeight: 56,
  },
  monthTap: {
    flex: 1,
  },
  monthText: {
    fontSize: 110,
    fontWeight: '900',
    letterSpacing: -4,
    lineHeight: 100,
    width: SCREEN_WIDTH - SPACING.md * 2 - 64,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    paddingLeft: 2,
  },
  navButton: {
    paddingHorizontal: SPACING.xs,
  },
  navArrow: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '400',
  },
  yearText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
  },
});
