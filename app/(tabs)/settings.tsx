import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/hooks/use-auth';
import { requestNotificationPermission } from '@/hooks/use-notifications';
import { ThemedText } from '@/components/themed-text';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { ACCENT_COLORS } from '@/constants/theme';
import { ThemePreference, AccentColor } from '@/types/settings';

const THEME_OPTIONS: { value: ThemePreference; label: string; emoji: string }[] = [
  { value: 'light', label: 'Light', emoji: '☀️' },
  { value: 'dark', label: 'Dark', emoji: '🌙' },
  { value: 'system', label: 'System', emoji: '⚙️' },
];

const ACCENT_ORDER: AccentColor[] = ['blue', 'indigo', 'purple', 'rose', 'red', 'orange', 'amber', 'green', 'teal'];

export default function SettingsScreen() {
  const colors = useAppColors();
  const { settings, updateSetting } = useSettings();
  const { enableAuth, disableAuth } = useAuth();
  const [authLoading, setAuthLoading] = useState(false);

  async function handleAuthToggle(value: boolean) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAuthLoading(true);
    try {
      if (value) {
        const success = await enableAuth();
        if (!success) {
          Alert.alert('Biometric Auth', 'Could not enable biometric authentication.');
        }
      } else {
        await disableAuth();
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleNotificationsToggle(value: boolean) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Notifications Blocked',
          'Please enable notifications in your device settings to use reminders.',
          [{ text: 'OK' }]
        );
        return;
      }
    }
    await updateSetting('notifications_enabled', value);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText style={styles.title}>Settings</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>APPEARANCE</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {THEME_OPTIONS.map((opt, i) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.optionRow,
                  i < THEME_OPTIONS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
                onPress={() => { Haptics.selectionAsync(); updateSetting('theme_preference', opt.value); }}
              >
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                <Text style={[styles.optionLabel, { color: colors.text }]}>{opt.label}</Text>
                <View
                  style={[
                    styles.radioOuter,
                    { borderColor: settings.theme_preference === opt.value ? colors.tint : colors.border },
                  ]}
                >
                  {settings.theme_preference === opt.value && (
                    <View style={[styles.radioInner, { backgroundColor: colors.tint }]} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ACCENT COLOR</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.accentGrid}>
              {ACCENT_ORDER.map((key) => {
                const accent = ACCENT_COLORS[key];
                const isSelected = settings.accent_color === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={styles.accentItem}
                    onPress={() => { Haptics.selectionAsync(); updateSetting('accent_color', key); }}
                  >
                    <View
                      style={[
                        styles.accentSwatch,
                        { backgroundColor: accent.light },
                        isSelected && { borderWidth: 3, borderColor: accent.light },
                      ]}
                    >
                      {isSelected && <View style={styles.accentCheck} />}
                    </View>
                    <Text style={[styles.accentLabel, { color: isSelected ? colors.tint : colors.textSecondary }]}>
                      {accent.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>PRIVACY & SECURITY</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.switchLabel, { color: colors.text }]}>Biometric Lock</Text>
                <Text style={[styles.switchSub, { color: colors.textSecondary }]}>
                  Require Face ID / fingerprint to open app
                </Text>
              </View>
              <Switch
                value={settings.auth_enabled}
                onValueChange={handleAuthToggle}
                disabled={authLoading}
                trackColor={{ false: colors.border, true: colors.tint + '80' }}
                thumbColor={settings.auth_enabled ? colors.tint : colors.muted}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>NOTIFICATIONS</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.switchLabel, { color: colors.text }]}>Habit Reminders</Text>
                <Text style={[styles.switchSub, { color: colors.textSecondary }]}>
                  Receive daily reminders for your habits
                </Text>
              </View>
              <Switch
                value={settings.notifications_enabled}
                onValueChange={handleNotificationsToggle}
                trackColor={{ false: colors.border, true: colors.tint + '80' }}
                thumbColor={settings.notifications_enabled ? colors.tint : colors.muted}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ABOUT</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.text }]}>Continuum</Text>
              <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>Version 1.0.0</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.text }]}>Data Storage</Text>
              <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>Local device only</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  section: { gap: SPACING.sm },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  optionEmoji: { fontSize: 18 },
  optionLabel: { flex: 1, fontSize: 16 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  accentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.md,
    gap: SPACING.md,
  },
  accentItem: {
    alignItems: 'center',
    gap: 4,
    width: 52,
  },
  accentSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accentCheck: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  accentLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  switchInfo: { flex: 1, gap: 2 },
  switchLabel: { fontSize: 16 },
  switchSub: { fontSize: 12 },
  divider: { height: 1, marginHorizontal: SPACING.md },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  aboutLabel: { fontSize: 15 },
  aboutValue: { fontSize: 14 },
});
