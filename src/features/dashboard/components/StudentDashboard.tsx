// Design Ref: §5.3 — StudentDashboard container component
import React from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useStudentDashboard } from '@/features/dashboard/hooks/useStudentDashboard';
import ProgressChart from './ProgressChart';
import LessonProgressCard from './LessonProgressCard';

interface StudentDashboardProps {
  userId: string | undefined;
}

export default function StudentDashboard({ userId }: StudentDashboardProps) {
  const { data, isLoading } = useStudentDashboard(userId);

  if (isLoading || !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  const progressPercent = data.totalSentences > 0
    ? Math.round((data.completedSentences / data.totalSentences) * 100) : 0;

  const chartData = data.lessonProgress.map((lp) => ({
    label: lp.lesson.title,
    value: lp.totalSentences > 0 ? Math.round((lp.completedSentences / lp.totalSentences) * 100) : 0,
  }));

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Progress</Text>

      {/* Summary stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progressPercent}%</Text>
          <Text style={styles.statLabel}>Overall Progress</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{data.completedSentences}/{data.totalSentences}</Text>
          <Text style={styles.statLabel}>Sentences Done</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{data.totalAttempts}</Text>
          <Text style={styles.statLabel}>Total Attempts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{data.correctRate}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
      </View>

      {/* Lesson completion chart */}
      <View style={styles.section}>
        <ProgressChart data={chartData} title="Lesson Completion" />
      </View>

      {/* Lesson progress cards */}
      <Text style={styles.sectionTitle}>By Lesson</Text>
      {data.lessonProgress.map((lp) => (
        <LessonProgressCard
          key={lp.lesson.id}
          title={lp.lesson.title}
          completedSentences={lp.completedSentences}
          totalSentences={lp.totalSentences}
          correctRate={lp.correctRate}
        />
      ))}

      {/* Recent activity */}
      <Text style={styles.sectionTitle}>Recent Activity</Text>
      {data.recentActivity.length === 0 ? (
        <Text style={styles.empty}>No activity yet</Text>
      ) : (
        data.recentActivity.map((a, i) => (
          <View key={i} style={styles.activityRow}>
            <Text style={styles.activityIcon}>{a.isCorrect ? '✓' : '✗'}</Text>
            <View style={styles.activityInfo}>
              <Text style={styles.activityText} numberOfLines={1}>{a.sentenceText}</Text>
              <Text style={styles.activityMeta}>{a.mode} • {new Date(a.createdAt).toLocaleDateString()}</Text>
            </View>
          </View>
        ))
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a1a', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 20, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1,
  },
  statValue: { fontSize: 28, fontWeight: '700', color: '#4285F4' },
  statLabel: { fontSize: 13, color: '#666', marginTop: 4 },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginTop: 20, marginBottom: 10 },
  empty: { color: '#999', fontSize: 14, textAlign: 'center', marginTop: 8 },
  activityRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, padding: 12, marginBottom: 6 },
  activityIcon: { fontSize: 16, marginRight: 10, color: '#333' },
  activityInfo: { flex: 1 },
  activityText: { fontSize: 14, color: '#333' },
  activityMeta: { fontSize: 12, color: '#888', marginTop: 2 },
});
