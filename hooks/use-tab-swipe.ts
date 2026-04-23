import { useMemo, useCallback } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

const TABS = ['/', '/habits', '/progress'] as const;
type TabRoute = typeof TABS[number];

export function useTabSwipe(current: TabRoute) {
  const idx = TABS.indexOf(current);

  const goNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.navigate(TABS[idx + 1] as never);
  }, [idx]);

  const goPrev = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.navigate(TABS[idx - 1] as never);
  }, [idx]);

  return useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-40, 40])
        .failOffsetY([-20, 20])
        .onEnd((e) => {
          'worklet';
          if (e.translationX < -60 && idx < TABS.length - 1) {
            runOnJS(goNext)();
          } else if (e.translationX > 60 && idx > 0) {
            runOnJS(goPrev)();
          }
        }),
    [goNext, goPrev, idx],
  );
}
