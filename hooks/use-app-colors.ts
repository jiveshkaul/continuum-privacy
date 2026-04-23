import { Colors, ACCENT_COLORS } from '@/constants/theme';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';
import { useSettings } from '@/context/SettingsContext';

export function useAppColors() {
  const scheme = useAppColorScheme();
  const { settings } = useSettings();
  const accent = ACCENT_COLORS[settings.accent_color] ?? ACCENT_COLORS.blue;
  const accentHex = accent[scheme];
  return {
    ...Colors[scheme],
    tint: accentHex,
    tabIconSelected: accentHex,
  };
}
