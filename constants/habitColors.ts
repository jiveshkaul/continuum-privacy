export interface HabitColor {
  name: string;
  light: string;
  dark: string;
}

export const HABIT_COLORS: HabitColor[] = [
  { name: 'Sky',     light: '#6C9BCF', dark: '#5B8BBF' },
  { name: 'Sage',    light: '#7BB87D', dark: '#6AA86C' },
  { name: 'Coral',   light: '#E07B72', dark: '#D06B62' },
  { name: 'Lavender',light: '#9B8FD4', dark: '#8B7FC4' },
  { name: 'Amber',   light: '#E6A740', dark: '#D69730' },
  { name: 'Mint',    light: '#5BBFB5', dark: '#4BAFA5' },
  { name: 'Rose',    light: '#D47FA6', dark: '#C46F96' },
  { name: 'Slate',   light: '#7A93A8', dark: '#6A8398' },
  { name: 'Peach',   light: '#E8956D', dark: '#D8855D' },
  { name: 'Teal',    light: '#4DABB0', dark: '#3D9BA0' },
  { name: 'Plum',    light: '#A87BAF', dark: '#987BA0' },
  { name: 'Sand',    light: '#C4A882', dark: '#B49872' },
];

export const DEFAULT_HABIT_COLOR = HABIT_COLORS[0].light;
