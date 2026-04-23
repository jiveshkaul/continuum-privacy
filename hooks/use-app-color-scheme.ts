import { useColorScheme } from 'react-native';
import { useSettings } from '@/context/SettingsContext';

export function useAppColorScheme(): 'light' | 'dark' {
  const systemScheme = useColorScheme() ?? 'light';
  const { settings } = useSettings();
  return settings.theme_preference === 'system' ? systemScheme : settings.theme_preference;
}
