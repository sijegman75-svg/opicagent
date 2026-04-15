// Design Ref: §5.4 — Progress bar chart (pure RN, no external chart lib)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ChartItem {
  label: string;
  value: number; // 0-100 percent
}

interface ProgressChartProps {
  data: ChartItem[];
  title?: string;
}

export default function ProgressChart({ data, title }: ProgressChartProps) {
  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      {data.map((item, index) => (
        <View key={index} style={styles.row}>
          <Text style={styles.label} numberOfLines={1}>{item.label}</Text>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${Math.min(item.value, 100)}%` }]} />
          </View>
          <Text style={styles.value}>{item.value}%</Text>
        </View>
      ))}
      {data.length === 0 && <Text style={styles.empty}>No data yet</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { width: 80, fontSize: 13, color: '#555' },
  barBg: { flex: 1, height: 16, backgroundColor: '#e5e7eb', borderRadius: 8, overflow: 'hidden', marginHorizontal: 8 },
  barFill: { height: '100%', backgroundColor: '#4285F4', borderRadius: 8 },
  value: { width: 40, fontSize: 13, color: '#333', textAlign: 'right', fontWeight: '600' },
  empty: { color: '#999', fontSize: 14, textAlign: 'center', marginTop: 8 },
});
