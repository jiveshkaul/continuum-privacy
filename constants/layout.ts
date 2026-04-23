import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const CALENDAR_COLUMNS = 7;
export const CALENDAR_CELL_SIZE = Math.floor((SCREEN_WIDTH - 16) / CALENDAR_COLUMNS);
export const CALENDAR_CELL_PADDING = 2;

export const TAB_BAR_HEIGHT = 60;
export const HEADER_HEIGHT = 56;

export const BORDER_RADIUS = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
