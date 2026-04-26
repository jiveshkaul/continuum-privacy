import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HabitProvider } from '@/context/HabitContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function AppNavigator() {
  const systemScheme = useSystemColorScheme();
  const { settings } = useSettings();

  const resolvedScheme =
    settings.theme_preference === 'system'
      ? (systemScheme ?? 'light')
      : settings.theme_preference;

  return (
    <ThemeProvider value={resolvedScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="habit-form"
          options={{ presentation: 'modal', headerShown: false }}
        />
      </Stack>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SettingsProvider>
          <HabitProvider>
            <AppNavigator />
          </HabitProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
