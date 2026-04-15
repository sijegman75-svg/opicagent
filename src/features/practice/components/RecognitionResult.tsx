import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface RecognitionResultProps {
  recognizedText: string;
  isCorrect: boolean;
}

export default function RecognitionResult({ recognizedText, isCorrect }: RecognitionResultProps) {
  return (
    <View style={[styles.container, isCorrect ? styles.correct : styles.wrong]}>
      <Text style={styles.text}>"{recognizedText}"</Text>
      <Text style={styles.label}>
        {isCorrect ? '✅ Correct!' : '❌ Try again'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 12, padding: 14, width: '100%', marginBottom: 12 },
  correct: { backgroundColor: '#ecfdf5' },
  wrong: { backgroundColor: '#fef2f2' },
  text: { fontSize: 15, color: '#333', fontStyle: 'italic' },
  label: { fontSize: 14, fontWeight: '600', marginTop: 4 },
});
