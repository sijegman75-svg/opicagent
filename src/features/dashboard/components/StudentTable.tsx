// Design Ref: §5.4 — Student table sub-component for AdminDashboard
import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import type { StudentRow } from '@/features/dashboard/hooks/useAdminDashboard';

interface StudentTableProps {
  students: StudentRow[];
  onSelectStudent: (id: string) => void;
}

export default function StudentTable({ students, onSelectStudent }: StudentTableProps) {
  return (
    <FlatList
      data={students}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.row}
          onPress={() => onSelectStudent(item.id)}
        >
          <View style={styles.rowInfo}>
            <Text style={styles.rowName}>{item.name}</Text>
            <Text style={styles.rowEmail}>{item.email}</Text>
          </View>
          <View style={styles.rowStats}>
            <Text style={styles.rowProgress}>{item.progressPercent}%</Text>
            <Text style={styles.rowAttempts}>{item.totalAttempts} attempts</Text>
            {item.lastActivity && (
              <Text style={styles.rowDate}>{new Date(item.lastActivity).toLocaleDateString()}</Text>
            )}
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No students found.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 16, fontWeight: '600', color: '#1a1a1a' },
  rowEmail: { fontSize: 13, color: '#888' },
  rowStats: { alignItems: 'flex-end' },
  rowProgress: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  rowAttempts: { fontSize: 12, color: '#888' },
  rowDate: { fontSize: 11, color: '#aaa', marginTop: 2 },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});
