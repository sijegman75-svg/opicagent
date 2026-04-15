import React from 'react';
import { View, StyleSheet } from 'react-native';

interface AttemptIndicatorProps {
  current: number;
  max: number;
}

export default function AttemptIndicator({ current, max }: AttemptIndicatorProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: max }).map((_, i) => (
        <View
          key={i}
          style={[styles.dot, i < current ? styles.active : styles.inactive]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  active: { backgroundColor: '#4285F4' },
  inactive: { backgroundColor: '#d1d5db' },
});
