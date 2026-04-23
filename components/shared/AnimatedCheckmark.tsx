import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

interface AnimatedCheckmarkProps {
  color?: string;
  size?: number;
  visible: boolean;
}

export function AnimatedCheckmark({ color = '#52C41A', size = 64, visible }: AnimatedCheckmarkProps) {
  const shortScale = useSharedValue(0);
  const longScale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withSpring(1);
      shortScale.value = withDelay(80, withSpring(1, { damping: 12, stiffness: 150 }));
      longScale.value = withDelay(200, withSpring(1, { damping: 12, stiffness: 150 }));
    } else {
      shortScale.value = 0;
      longScale.value = 0;
      opacity.value = 0;
    }
  }, [visible, shortScale, longScale, opacity]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const shortStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: shortScale.value }] }));
  const longStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: longScale.value }] }));

  const strokeWidth = size * 0.07;
  const shortLen = size * 0.25;
  const longLen = size * 0.5;

  return (
    <Animated.View style={[containerStyle, { width: size, height: size }]}>
      <View style={[styles.container, { width: size, height: size }]}>
        <View
          style={[
            styles.checkContainer,
            { width: size * 0.7, height: size * 0.5, bottom: size * 0.08 },
          ]}
        >
          <Animated.View
            style={[
              shortStyle,
              {
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: shortLen,
                height: strokeWidth,
                backgroundColor: color,
                borderRadius: strokeWidth,
                transformOrigin: 'left',
                transform: [{ rotate: '45deg' }, { scaleX: shortScale.value }],
              },
            ]}
          />
          <Animated.View
            style={[
              longStyle,
              {
                position: 'absolute',
                left: shortLen * 0.65,
                bottom: shortLen * 0.65,
                width: longLen,
                height: strokeWidth,
                backgroundColor: color,
                borderRadius: strokeWidth,
                transformOrigin: 'left',
                transform: [{ rotate: '-50deg' }, { scaleX: longScale.value }],
              },
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkContainer: {
    position: 'absolute',
  },
});
