import React from 'react';
import { Text, StyleSheet } from 'react-native';

interface SentenceDisplayProps {
  text: string;
}

export default function SentenceDisplay({ text }: SentenceDisplayProps) {
  return <Text style={styles.sentence}>{text}</Text>;
}

const styles = StyleSheet.create({
  sentence: { fontSize: 22, fontWeight: '700', color: '#1a1a1a', textAlign: 'center', marginBottom: 16 },
});
