import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { PracticeMode } from '@/types';

interface AgentMessageProps {
  message: string;
  mode: PracticeMode;
  attempt: number;
  maxAttempts: number;
}

export default function AgentMessage({ message, mode, attempt, maxAttempts }: AgentMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.modeText}>
        {mode === 'guided' ? 'Guided Mode' : 'Independent Mode'} — Attempt {attempt}/{maxAttempts}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#f0f4ff', borderRadius: 12, padding: 16, width: '100%', marginBottom: 16 },
  message: { fontSize: 16, color: '#1a1a1a', fontWeight: '600' },
  modeText: { fontSize: 13, color: '#666', marginTop: 4 },
});
