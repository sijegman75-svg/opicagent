// Design Ref: §4.2 — Content management hook
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabase';
import type { Lesson, Sentence } from '@/types';

export function useContentManager() {
  const [lessons, setLessons] = useState<(Lesson & { sentenceCount: number })[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sentences, setSentences] = useState<Sentence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<'lessons' | 'sentences'>('lessons');

  useEffect(() => {
    loadLessons();
  }, []);

  useEffect(() => {
    if (selectedLessonId) loadSentences(selectedLessonId);
  }, [selectedLessonId]);

  async function loadLessons() {
    setIsLoading(true);
    const { data: lessonData } = await supabase.from('lessons').select('*').order('order');
    const { data: sentenceData } = await supabase.from('sentences').select('lesson_id');

    const lessonList = (lessonData ?? []).map((l: any) => ({
      ...l,
      sentenceCount: (sentenceData ?? []).filter((s: any) => s.lesson_id === l.id).length,
    }));

    setLessons(lessonList);
    setIsLoading(false);
  }

  async function loadSentences(lessonId: string) {
    const { data } = await supabase
      .from('sentences')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('order');
    setSentences((data ?? []) as Sentence[]);
  }

  async function deleteLesson(lessonId: string) {
    const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
    if (!error) {
      setLessons((prev) => prev.filter((l) => l.id !== lessonId));
      if (selectedLessonId === lessonId) {
        setSelectedLessonId(null);
        setSentences([]);
      }
    }
    return error;
  }

  async function deleteSentence(sentenceId: string) {
    const { error } = await supabase.from('sentences').delete().eq('id', sentenceId);
    if (!error) {
      setSentences((prev) => prev.filter((s) => s.id !== sentenceId));
    }
    return error;
  }

  return {
    lessons,
    selectedLessonId,
    setSelectedLessonId,
    sentences,
    isLoading,
    tab,
    setTab,
    loadLessons,
    loadSentences,
    deleteLesson,
    deleteSentence,
  };
}
