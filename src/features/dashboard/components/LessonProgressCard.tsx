import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface LessonProgressCardProps {
  title: string;
  completedSentences: number;
  totalSentences: number;
  correctRate: number;
}

export default function LessonProgressCard({ title, completedSentences, totalSentences, correctRate }: LessonProgressCardProps) {
  const percent = totalSentences > 0 ? Math.round((completedSentences / totalSentences) * 100) : 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.percent}>{percent}%</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.stats}>
        <Text style={styles.stat}>{completedSentences}/{totalSentences} sentences</Text>
        <Text style={styles.stat}>{correctRate}% accuracy</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2, elevation: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '600', color: '#1a1a1a', flex: 1, marginRight: 8 },
  percent: { fontSize: 16, fontWeight: '700', color: '#4285F4' },
  barBg: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: '100%', backgroundColor: '#4285F4', borderRadius: 4 },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { fontSize: 12, color: '#888' },
});
