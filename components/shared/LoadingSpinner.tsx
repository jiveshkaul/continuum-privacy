import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAppColors } from '@/hooks/use-app-colors';

export function LoadingSpinner() {
  const colors = useAppColors();
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
