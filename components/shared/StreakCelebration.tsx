import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { HABIT_COLORS } from '@/constants/habitColors';

const PARTICLES = 16;

interface Particle {
  angle: number;
  distance: number;
  colorIndex: number;
  size: number;
  delay: number;
}

const particles: Particle[] = Array.from({ length: PARTICLES }, (_, i) => ({
  angle: (i / PARTICLES) * 2 * Math.PI,
  distance: 40 + Math.random() * 30,
  colorIndex: i % HABIT_COLORS.length,
  size: 5 + Math.random() * 4,
  delay: i * 20,
}));

function ParticleView({ p, visible }: { p: Particle; visible: boolean }) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = withDelay(p.delay, withSpring(1, { damping: 10, stiffness: 80 }));
      opacity.value = withDelay(
        p.delay,
        withSequence(
          withTiming(1, { duration: 100 }),
          withDelay(400, withTiming(0, { duration: 300 }))
        )
      );
    } else {
      progress.value = 0;
      opacity.value = 0;
    }
  }, [visible, progress, opacity, p.delay]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.cos(p.angle) * p.distance * progress.value },
      { translateY: Math.sin(p.angle) * p.distance * progress.value },
      { scale: 1 - progress.value * 0.3 },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        style,
        styles.particle,
        {
          width: p.size,
          height: p.size,
          borderRadius: p.size / 2,
          backgroundColor: HABIT_COLORS[p.colorIndex].light,
        },
      ]}
    />
  );
}

interface StreakCelebrationProps {
  visible: boolean;
}

export function StreakCelebration({ visible }: StreakCelebrationProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((p, i) => (
        <ParticleView key={i} p={p} visible={visible} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
  },
});
