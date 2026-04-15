// Design Ref: §5.4 — Student Home (레슨 목록)
// Plan SC: SC-1 — 학습 흐름 진입점
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useLessonStore } from '@/stores/lesson-store';
import type { Lesson, StudentProgress } from '@/types';

interface LessonWithProgress extends Lesson {
  progressPercent: number;
}

export default function StudentHome() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { lessons, setLessons, isLoading, setLoading } = useLessonStore();
  const [lessonProgress, setLessonProgress] = useState<LessonWithProgress[]>([]);
  const [overallPercent, setOverallPercent] = useState(0);

  useEffect(() => {
    loadLessons();
  }, []);

  async function loadLessons() {
    setLoading(true);

    const [
      { data: lessonData },
      { data: sentenceData },
      { data: progressData },
    ] = await Promise.all([
      supabase.from('lessons').select('*').order('order', { ascending: true }),
      supabase.from('sentences').select('id, lesson_id'),
      user ? supabase.from('student_progress').select('*').eq('user_id', user.id) : { data: [] },
    ]);

    const lessonList = (lessonData ?? []) as Lesson[];
    setLessons(lessonList);

    const progress = (progressData ?? []) as StudentProgress[];
    const allSentences = sentenceData ?? [];

    const withProgress: LessonWithProgress[] = lessonList.map((lesson) => {
      const lessonSentenceIds = (allSentences as any[])
        .filter((s) => s.lesson_id === lesson.id)
        .map((s) => s.id);
      const completed = progress.filter(
        (p) => lessonSentenceIds.includes(p.sentence_id) && p.guided_completed && p.independent_completed
      ).length;
      return {
        ...lesson,
        progressPercent: lessonSentenceIds.length > 0
          ? Math.round((completed / lessonSentenceIds.length) * 100) : 0,
      };
    });

    setLessonProgress(withProgress);

    const totalCompleted = progress.filter((p) => p.guided_completed && p.independent_completed).length;
    setOverallPercent(allSentences.length > 0 ? Math.round((totalCompleted / allSentences.length) * 100) : 0);

    setLoading(false);
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Overall progress bar */}
      <View style={styles.overallBar}>
        <Text style={styles.overallText}>Overall Progress</Text>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${overallPercent}%` }]} />
        </View>
        <Text style={styles.overallPercent}>{overallPercent}%</Text>
      </View>

      <FlatList
        data={lessonProgress}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/(auth)/(student)/lessons/${item.id}`)}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.description && (
                <Text style={styles.cardDescription}>{item.description}</Text>
              )}
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.progressPercent}%</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No lessons available yet.</Text>}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  overallBar: { backgroundColor: '#fff', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  overallText: { fontSize: 13, color: '#666', fontWeight: '600', width: 90 },
  barBg: { flex: 1, height: 10, backgroundColor: '#e5e7eb', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#4285F4', borderRadius: 5 },
  overallPercent: { fontSize: 14, fontWeight: '700', color: '#4285F4', width: 40, textAlign: 'right' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#1a1a1a' },
  cardDescription: { fontSize: 14, color: '#666', marginTop: 4 },
  badge: { backgroundColor: '#e8f0fe', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 14, fontWeight: '700', color: '#4285F4' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
});
