// Design Ref: §5.4 — Admin Student Detail component
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { supabase } from '@/services/supabase';
import ProgressChart from '@/features/dashboard/components/ProgressChart';
import type { UserProfile, StudentProgress, Lesson } from '@/types';

interface PracticeRecord {
  id: string;
  sentence_id: string;
  mode: 'guided' | 'independent';
  attempt_number: number;
  recognized_text: string;
  is_correct: boolean;
  created_at: string;
}

interface StudentDetailProps {
  studentId: string;
}

export default function StudentDetail({ studentId }: StudentDetailProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [practiceRecords, setPracticeRecords] = useState<PracticeRecord[]>([]);
  const [lessonChartData, setLessonChartData] = useState<{ label: string; value: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStudent();
  }, [studentId]);

  async function loadStudent() {
    setIsLoading(true);

    const [
      { data: profileData },
      { data: progressData },
      { data: lessons },
      { data: sentences },
      { data: records },
    ] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', studentId).single(),
      supabase.from('student_progress').select('*').eq('user_id', studentId),
      supabase.from('lessons').select('*').order('order'),
      supabase.from('sentences').select('id, lesson_id, text'),
      supabase
        .from('practice_records')
        .select('id, sentence_id, mode, attempt_number, recognized_text, is_correct, created_at')
        .eq('user_id', studentId)
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    if (profileData) setProfile(profileData as UserProfile);
    const prog = (progressData ?? []) as StudentProgress[];
    setProgress(prog);
    setPracticeRecords((records ?? []) as PracticeRecord[]);

    // Build lesson chart data
    const chartData = ((lessons ?? []) as Lesson[]).map((lesson) => {
      const lessonSentenceIds = (sentences ?? [])
        .filter((s: any) => s.lesson_id === lesson.id)
        .map((s: any) => s.id);
      const completed = prog.filter(
        (p) => lessonSentenceIds.includes(p.sentence_id) && p.guided_completed && p.independent_completed
      ).length;
      return {
        label: lesson.title,
        value: lessonSentenceIds.length > 0 ? Math.round((completed / lessonSentenceIds.length) * 100) : 0,
      };
    });
    setLessonChartData(chartData);
    setIsLoading(false);
  }

  if (isLoading || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  const totalAttempts = progress.reduce((s, p) => s + p.guided_attempts + p.independent_attempts, 0);
  const totalCorrect = progress.reduce((s, p) => s + p.guided_correct + p.independent_correct, 0);
  const completed = progress.filter((p) => p.guided_completed && p.independent_completed).length;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.name}>{profile.name}</Text>
      <Text style={styles.email}>{profile.email}</Text>
      <Text style={styles.joined}>Joined: {new Date(profile.created_at).toLocaleDateString()}</Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalAttempts}</Text>
          <Text style={styles.statLabel}>Attempts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0}%
          </Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
      </View>

      {/* Lesson progress chart */}
      <View style={styles.chartSection}>
        <ProgressChart data={lessonChartData} title="Progress by Lesson" />
      </View>

      {/* Practice records per sentence (Design §5.4) */}
      <View style={styles.recordsSection}>
        <Text style={styles.sectionTitle}>Recent Practice Records</Text>
        {practiceRecords.length === 0 ? (
          <Text style={styles.emptyRecords}>No practice records yet.</Text>
        ) : (
          practiceRecords.map((record) => (
            <View key={record.id} style={styles.recordRow}>
              <View style={styles.recordMeta}>
                <Text style={styles.recordMode}>{record.mode}</Text>
                <Text style={styles.recordAttempt}>Attempt {record.attempt_number}</Text>
              </View>
              <Text style={styles.recordText} numberOfLines={1}>{record.recognized_text || '—'}</Text>
              <View style={[styles.recordBadge, record.is_correct ? styles.badgeCorrect : styles.badgeWrong]}>
                <Text style={styles.badgeText}>{record.is_correct ? 'Correct' : 'Wrong'}</Text>
              </View>
              <Text style={styles.recordDate}>
                {new Date(record.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 24, fontWeight: '700', color: '#1a1a1a' },
  email: { fontSize: 15, color: '#666', marginTop: 2 },
  joined: { fontSize: 13, color: '#999', marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: '#4285F4' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  chartSection: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginTop: 20 },
  recordsSection: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 12 },
  emptyRecords: { fontSize: 14, color: '#999', textAlign: 'center', paddingVertical: 8 },
  recordRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#f3f4f6', gap: 8,
  },
  recordMeta: { width: 80 },
  recordMode: { fontSize: 11, color: '#4285F4', fontWeight: '600', textTransform: 'capitalize' },
  recordAttempt: { fontSize: 11, color: '#888' },
  recordText: { flex: 1, fontSize: 13, color: '#333' },
  recordBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeCorrect: { backgroundColor: '#dcfce7' },
  badgeWrong: { backgroundColor: '#fee2e2' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#1a1a1a' },
  recordDate: { fontSize: 11, color: '#aaa', width: 64, textAlign: 'right' },
});
