import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CheckInStatus } from '@/types/habit';
import { useAppColors } from '@/hooks/use-app-colors';

interface HabitDotProps {
  color: string;
  status: CheckInStatus;
  size?: number;
  index?: number;
}

export function HabitDot({ color, status, size = 7, index = 0 }: HabitDotProps) {
  const colors = useAppColors();

  const dotStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor:
      status === 'completed'
        ? color
        : status === 'missed'
        ? colors.danger
        : `${color}55`,
    borderWidth: status === 'missed' ? 0 : 0,
    opacity: status === 'pending' ? 0.45 : 1,
  };

  return (
    <Animated.View entering={FadeIn.delay(index * 30).duration(200)}>
      <View style={[styles.dot, dotStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dot: {
    margin: 1,
  },
});
