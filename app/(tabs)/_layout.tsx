import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAppColors } from '@/hooks/use-app-colors';

import HomeScreen from '.';
import HabitsScreen from './habits';
import ProgressScreen from './progress';

const TAB_ICONS = ['calendar.badge.checkmark', 'checkmark.circle', 'chart.bar'] as const;
const TAB_H = 64;
const SCREENS = [HomeScreen, HabitsScreen, ProgressScreen] as const;

export default function TabLayout() {
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const { width, height: screenH } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const tabBarH = TAB_H + insets.bottom;
  const pagerH = screenH - tabBarH;

  function snapTo(index: number) {
    scrollRef.current?.scrollTo({ x: index * width, animated: true });
    setActiveIndex(index);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Native horizontal pager — no RNGH gesture conflicts with inner vertical ScrollViews */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          if (index !== activeIndex) {
            setActiveIndex(index);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }}
        style={{ width, height: pagerH }}
      >
        {SCREENS.map((Screen, i) => (
          <View key={i} style={{ width, height: pagerH }}>
            <Screen />
          </View>
        ))}
      </ScrollView>

      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            paddingBottom: insets.bottom,
            height: tabBarH,
          },
        ]}
      >
        {TAB_ICONS.map((icon, i) => (
          <TouchableOpacity
            key={i}
            style={styles.tabItem}
            onPress={() => snapTo(i)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrap, activeIndex === i && { backgroundColor: colors.tint + '1A' }]}>
              <IconSymbol
                size={22}
                name={icon}
                color={activeIndex === i ? colors.tint : colors.tabIconDefault}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 10,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconWrap: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 100 },
});
