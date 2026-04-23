import { Platform } from 'react-native';
import { AccentColor } from '@/types/settings';

const tintColorLight = '#6C9BCF';
const tintColorDark = '#7BAADF';

export const ACCENT_COLORS: Record<AccentColor, { light: string; dark: string; label: string }> = {
  blue:   { light: '#6C9BCF', dark: '#7BAADF', label: 'Blue' },
  indigo: { light: '#6366F1', dark: '#818CF8', label: 'Indigo' },
  purple: { light: '#9B6CC4', dark: '#B07FD4', label: 'Purple' },
  rose:   { light: '#D46888', dark: '#E07AA0', label: 'Rose' },
  red:    { light: '#D45B5B', dark: '#E07070', label: 'Red' },
  orange: { light: '#E8874A', dark: '#F09960', label: 'Orange' },
  amber:  { light: '#D4A017', dark: '#F0BB30', label: 'Amber' },
  green:  { light: '#52A86E', dark: '#5EC47F', label: 'Green' },
  teal:   { light: '#4A9E9E', dark: '#5BBFBF', label: 'Teal' },
};

export const Colors = {
  light: {
    text: '#1A1F2E',
    textSecondary: '#6B7280',
    background: '#F0F4F8',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2F7',
    border: '#E2E8F0',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorLight,
    success: '#52C41A',
    danger: '#FF4D4F',
    muted: '#A0AEC0',
    cardShadow: 'rgba(0,0,0,0.06)',
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#0F1117',
    surface: '#1A1D24',
    surfaceAlt: '#252829',
    border: '#2D3135',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
    success: '#49AA19',
    danger: '#A61D24',
    muted: '#6B7280',
    cardShadow: 'rgba(0,0,0,0.25)',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
