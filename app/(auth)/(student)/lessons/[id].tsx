// Design Ref: §5.4 — Sentence List (레슨 상세)
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/auth-store';
import type { Sentence, StudentProgress } from '@/types';

interface SentenceWithStatus extends Sentence {
  status: 'done' | 'in-progress' | 'not-started';
}

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [sentences, setSentences] = useState<SentenceWithStatus[]>([]);
  const [lessonTitle, setLessonTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSentences();
  }, [id]);

  async function loadSentences() {
    setIsLoading(true);

    const [
      { data: sentenceData },
      { data: lessonData },
      { data: progressData },
    ] = await Promise.all([
      supabase.from('sentences').select('*').eq('lesson_id', id).order('order', { ascending: true }),
      supabase.from('lessons').select('title').eq('id', id).single(),
      user ? supabase.from('student_progress').select('*').eq('user_id', user.id) : { data: [] },
    ]);

    if (lessonData) setLessonTitle((lessonData as any).title);

    const progress = (progressData ?? []) as StudentProgress[];
    const withStatus: SentenceWithStatus[] = ((sentenceData ?? []) as Sentence[]).map((s) => {
      const p = progress.find((pr) => pr.sentence_id === s.id);
      let status: 'done' | 'in-progress' | 'not-started' = 'not-started';
      if (p?.guided_completed && p?.independent_completed) status = 'done';
      else if (p) status = 'in-progress';
      return { ...s, status };
    });

    setSentences(withStatus);
    setIsLoading(false);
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
      {lessonTitle !== '' && <Text style={styles.header}>{lessonTitle}</Text>}
      <FlatList
        data={sentences}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/(auth)/(student)/practice/${item.id}`)}
          >
            <Text style={styles.index}>{index + 1}</Text>
            <Text style={styles.text} numberOfLines={1}>{item.text}</Text>
            <Text style={styles.statusBadge}>
              {item.status === 'done' ? '✅' : item.status === 'in-progress' ? '🔄' : '○'}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No sentences in this lesson.</Text>}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: '700', color: '#1a1a1a', padding: 16, paddingBottom: 0 },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1,
  },
  index: { fontSize: 16, fontWeight: '700', color: '#4285F4', marginRight: 12, width: 28, textAlign: 'center' },
  text: { fontSize: 16, color: '#1a1a1a', flex: 1 },
  statusBadge: { fontSize: 18, marginLeft: 8 },
  empty: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
});
