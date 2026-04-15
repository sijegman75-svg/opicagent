// Design Ref: §5.1 — Practice Screen route (thin wrapper)
// Plan SC: SC-1, SC-2, SC-3 — 가이드/독립 모드, TTS, STT 텍스트 매칭
import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/auth-store';
import PracticeScreen from '@/features/practice/components/PracticeScreen';
import type { Sentence } from '@/types';

export default function PracticeScreen() {
  const { sentenceId } = useLocalSearchParams<{ sentenceId: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [sentence, setSentence] = useState<Sentence | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalSentences, setTotalSentences] = useState(0);

  useEffect(() => {
    loadSentence();
  }, [sentenceId]);

  async function loadSentence() {
    const { data } = await supabase
      .from('sentences')
      .select('*')
      .eq('id', sentenceId)
      .single();
    if (data) {
      setSentence(data as Sentence);
      // Load progress info (current/total)
      const { data: siblings, count } = await supabase
        .from('sentences')
        .select('id', { count: 'exact' })
        .eq('lesson_id', (data as Sentence).lesson_id)
        .order('order');
      setTotalSentences(count ?? 0);
      const idx = (siblings ?? []).findIndex((s: any) => s.id === sentenceId);
      setCurrentIndex(idx >= 0 ? idx + 1 : 1);
    }
  }

  function handleComplete() {
    Alert.alert('Complete!', 'Great job on this sentence!', [
      { text: 'Next Sentence', onPress: handleNextSentence },
      { text: 'Back to List', onPress: () => router.back() },
    ]);
  }

  async function handleNextSentence() {
    if (!sentence) return;
    const { data: siblings } = await supabase
      .from('sentences')
      .select('id')
      .eq('lesson_id', sentence.lesson_id)
      .order('order');
    const ids = (siblings ?? []).map((s: any) => s.id);
    const currentIdx = ids.indexOf(sentence.id);
    if (currentIdx < ids.length - 1) {
      router.replace(`/(auth)/(student)/practice/${ids[currentIdx + 1]}`);
    } else {
      Alert.alert('Lesson Complete!', 'You finished all sentences!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  }

  if (!sentence || !user) return null;

  return (
    <PracticeScreen
      sentence={sentence}
      userId={user.id}
      onComplete={handleComplete}
      currentIndex={currentIndex}
      totalSentences={totalSentences}
    />
  );
}
