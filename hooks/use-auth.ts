import { useState, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { useSettings } from '@/context/SettingsContext';

const PIN_KEY = 'habit_planner_pin';

export function useAuth() {
  const { settings, updateSetting } = useSettings();
  const [isLocked, setIsLocked] = useState(settings.auth_enabled);

  const authenticate = useCallback(async (): Promise<boolean> => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Habit Planner',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use PIN',
      });
      if (result.success) {
        setIsLocked(false);
        return true;
      }
      return false;
    }

    return false;
  }, []);

  const lock = useCallback(() => {
    if (settings.auth_enabled) {
      setIsLocked(true);
    }
  }, [settings.auth_enabled]);

  const enableAuth = useCallback(async (): Promise<boolean> => {
    const success = await authenticate();
    if (success) {
      await updateSetting('auth_enabled', true);
    }
    return success;
  }, [authenticate, updateSetting]);

  const disableAuth = useCallback(async (): Promise<void> => {
    await updateSetting('auth_enabled', false);
    await SecureStore.deleteItemAsync(PIN_KEY).catch(() => {});
    setIsLocked(false);
  }, [updateSetting]);

  return { isLocked, authenticate, lock, enableAuth, disableAuth };
}
