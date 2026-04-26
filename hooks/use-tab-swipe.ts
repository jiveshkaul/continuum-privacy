import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

const TABS = ['/', '/habits', '/progress'] as const;
type TabRoute = typeof TABS[number];

const W = Dimensions.get('window').width;
const THRESHOLD = 55;
const SPRING = { damping: 22, stiffness: 200, mass: 0.9 };

// Module-level state shared across all tab instances
let swipeDir: 'forward' | 'backward' = 'forward';
let pendingSwipe = false;

export function useTabSwipe(current: TabRoute) {
  const idx = TABS.indexOf(current);
  const isFocused = useIsFocused();
  const isFirstFocus = useRef(true);
  const translateX = useSharedValue(0);

  const navigate = useCallback(
    (dir: 'forward' | 'backward') => {
      swipeDir = dir;
      pendingSwipe = true;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      translateX.value = 0;
      router.navigate(TABS[dir === 'forward' ? idx + 1 : idx - 1] as never);
    },
    [idx, translateX],
  );

  // Slide in from the correct side when gaining focus after a swipe
  useEffect(() => {
    if (!isFocused) return;
    if (isFirstFocus.current) {
      isFirstFocus.current = false;
      return;
    }
    if (!pendingSwipe) return;
    pendingSwipe = false;
    translateX.value = swipeDir === 'forward' ? W : -W;
    translateX.value = withSpring(0, SPRING);
  }, [isFocused]);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-15, 15])
        .failOffsetY([-20, 20])
        .onUpdate((e) => {
          'worklet';
          const tx = e.translationX;
          const atStart = idx === 0;
          const atEnd = idx === TABS.length - 1;
          // Rubber-band at edges, free movement in valid direction
          if (tx < 0) translateX.value = atEnd ? tx * 0.08 : tx;
          else translateX.value = atStart ? tx * 0.08 : tx;
        })
        .onEnd((e) => {
          'worklet';
          const tx = e.translationX;
          if (tx < -THRESHOLD && idx < TABS.length - 1) {
            translateX.value = withTiming(-W, { duration: 220 }, () => {
              runOnJS(navigate)('forward');
            });
          } else if (tx > THRESHOLD && idx > 0) {
            translateX.value = withTiming(W, { duration: 220 }, () => {
              runOnJS(navigate)('backward');
            });
          } else {
            translateX.value = withSpring(0, SPRING);
          }
        }),
    [idx, navigate, translateX],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return { gesture, animatedStyle };
}
