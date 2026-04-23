import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { HABIT_COLORS } from '@/constants/habitColors';
import { SPACING, BORDER_RADIUS } from '@/constants/layout';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface HabitColorPickerProps {
  selectedColor: string;
  onSelect: (color: string) => void;
}

function ColorSwatch({ color, isSelected, onPress }: {
  color: string;
  isSelected: boolean;
  onSelect?: never;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <TouchableOpacity
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      onPressIn={() => { scale.value = withSpring(0.9); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      activeOpacity={0.8}
    >
      <Animated.View style={[styles.swatchWrapper, animStyle]}>
        <View
          style={[
            styles.swatch,
            { backgroundColor: color },
            isSelected && styles.swatchSelected,
          ]}
        />
        {isSelected && <View style={[styles.ring, { borderColor: color }]} />}
      </Animated.View>
    </TouchableOpacity>
  );
}

export function HabitColorPicker({ selectedColor, onSelect }: HabitColorPickerProps) {
  const scheme = useColorScheme() ?? 'light';

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {HABIT_COLORS.map((c) => {
        const hex = scheme === 'dark' ? c.dark : c.light;
        return (
          <ColorSwatch
            key={c.name}
            color={hex}
            isSelected={selectedColor === hex}
            onPress={() => onSelect(hex)}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  swatchWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
  },
  swatchSelected: {
    width: 24,
    height: 24,
  },
  ring: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
  },
});
