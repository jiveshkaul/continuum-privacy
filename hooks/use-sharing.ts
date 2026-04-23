import { useRef } from 'react';
import { View } from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

export function useSharing() {
  const viewShotRef = useRef<ViewShot>(null);

  async function captureAndShare(): Promise<void> {
    if (!viewShotRef.current) return;

    try {
      const uri = await (viewShotRef.current as any).capture();
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Share your progress',
        });
      }
    } catch (e) {
      console.error('Share failed:', e);
    }
  }

  return { viewShotRef, captureAndShare };
}
