import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ViewShot from 'react-native-view-shot';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';

interface ShareCardProps {
  weekRate: number;
  allTimeRate: number;
  totalCompleted: number;
  habitCount: number;
}

export const ShareCard = forwardRef<ViewShot, ShareCardProps>(
  ({ weekRate, allTimeRate, totalCompleted, habitCount }, ref) => {
    const colors = useAppColors();

    return (
      <ViewShot
        ref={ref}
        options={{ format: 'png', quality: 1 }}
        style={[styles.card, { backgroundColor: colors.surface }]}
      >
        <View collapsable={false} style={styles.inner}>
          <Text style={[styles.title, { color: colors.text }]}>Continuum</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>My Progress</Text>

          <View style={styles.stats}>
            <View style={[styles.stat, { backgroundColor: colors.tint + '20' }]}>
              <Text style={[styles.statValue, { color: colors.tint }]}>{weekRate}%</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>This Week</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.statValue, { color: colors.success }]}>{allTimeRate}%</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>All Time</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.statValue, { color: colors.text }]}>{totalCompleted}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Done</Text>
            </View>
          </View>

          <Text style={[styles.footer, { color: colors.muted }]}>
            {habitCount} habit{habitCount !== 1 ? 's' : ''} tracked • Continuum App
          </Text>
        </View>
      </ViewShot>
    );
  }
);

ShareCard.displayName = 'ShareCard';

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    width: 320,
  },
  inner: {
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontWeight: '500', marginBottom: SPACING.sm },
  stats: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  stat: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 11, textAlign: 'center' },
  footer: { fontSize: 11, textAlign: 'center', marginTop: SPACING.xs },
});
