// Design Ref: §5.4 — Admin Dashboard component
// Plan SC: SC-6 — 관리자 대시보드에서 전체 학생 진도 확인
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAdminDashboard } from '@/features/dashboard/hooks/useAdminDashboard';
import StudentTable from './StudentTable';

const SORT_OPTIONS = [
  { key: 'name' as const, label: 'Name' },
  { key: 'progress' as const, label: 'Progress' },
  { key: 'activity' as const, label: 'Activity' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { students, filtered, search, setSearch, sortBy, setSortBy, isLoading } = useAdminDashboard();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>Students: {students.length}</Text>
        <Text style={styles.summaryText}>
          Avg Progress: {students.length > 0
            ? Math.round(students.reduce((s, st) => s + st.progressPercent, 0) / students.length) : 0}%
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search by name or email..."
        value={search}
        onChangeText={setSearch}
      />

      {/* Sort buttons */}
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort:</Text>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortBtn, sortBy === opt.key && styles.sortBtnActive]}
            onPress={() => setSortBy(opt.key)}
          >
            <Text style={[styles.sortBtnText, sortBy === opt.key && styles.sortBtnTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <StudentTable
        students={filtered}
        onSelectStudent={(id) => router.push(`/(auth)/(admin)/students/${id}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryText: { fontSize: 14, color: '#666', fontWeight: '600' },
  searchInput: {
    backgroundColor: '#fff', borderRadius: 8, padding: 12, fontSize: 15,
    marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb',
  },
  sortRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  sortLabel: { fontSize: 13, color: '#666', marginRight: 4 },
  sortBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#e5e7eb' },
  sortBtnActive: { backgroundColor: '#4285F4' },
  sortBtnText: { fontSize: 12, color: '#666', fontWeight: '600' },
  sortBtnTextActive: { color: '#fff' },
});
