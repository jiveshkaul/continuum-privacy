export type ThemePreference = 'light' | 'dark' | 'system';
export type AccentColor = 'blue' | 'indigo' | 'purple' | 'rose' | 'red' | 'orange' | 'amber' | 'green' | 'teal';

export interface AppSettings {
  theme_preference: ThemePreference;
  accent_color: AccentColor;
  auth_enabled: boolean;
  pin_hash: string | null;
  notifications_enabled: boolean;
  onboarding_complete: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme_preference: 'system',
  accent_color: 'blue',
  auth_enabled: false,
  pin_hash: null,
  notifications_enabled: true,
  onboarding_complete: false,
};
