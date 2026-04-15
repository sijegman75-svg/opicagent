// Design Ref: §4.2 — Student dashboard data hook
import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabase';
import type { Lesson, StudentProgress } from '@/types';

interface LessonProgress {
  lesson: Lesson;
  completedSentences: number;
  totalSentences: number;
  correctRate: number;
}

interface RecentActivity {
  sentenceText: string;
  isCorrect: boolean;
  mode: string;
  createdAt: string;
}

interface DashboardData {
  totalSentences: number;
  completedSentences: number;
  totalAttempts: number;
  correctRate: number;
  lessonProgress: LessonProgress[];
  recentActivity: RecentActivity[];
}

export function useStudentDashboard(userId: string | undefined) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userId) loadData(userId);
  }, [userId]);

  async function loadData(uid: string) {
    setIsLoading(true);

    const [
      { data: progress },
      { data: lessons },
      { data: sentences },
      { data: records },
    ] = await Promise.all([
      supabase.from('student_progress').select('*').eq('user_id', uid),
      supabase.from('lessons').select('*').order('order'),
      supabase.from('sentences').select('*'),
      supabase.from('practice_records').select('*, sentences(text)').eq('user_id', uid).order('created_at', { ascending: false }).limit(5),
    ]);

    const progressList = (progress ?? []) as StudentProgress[];
    const lessonList = (lessons ?? []) as Lesson[];
    const sentenceList = sentences ?? [];

    const completed = progressList.filter((p) => p.guided_completed && p.independent_completed).length;
    const totalAttempts = progressList.reduce((s, p) => s + p.guided_attempts + p.independent_attempts, 0);
    const totalCorrect = progressList.reduce((s, p) => s + p.guided_correct + p.independent_correct, 0);

    const lessonProgress: LessonProgress[] = lessonList.map((lesson) => {
      const lessonSentences = sentenceList.filter((s: any) => s.lesson_id === lesson.id);
      const lessonSentenceIds = new Set(lessonSentences.map((s: any) => s.id));
      const lessonProg = progressList.filter((p) => lessonSentenceIds.has(p.sentence_id));
      const lessonCompleted = lessonProg.filter((p) => p.guided_completed && p.independent_completed).length;
      const lessonAttempts = lessonProg.reduce((s, p) => s + p.guided_attempts + p.independent_attempts, 0);
      const lessonCorrect = lessonProg.reduce((s, p) => s + p.guided_correct + p.independent_correct, 0);
      return {
        lesson,
        completedSentences: lessonCompleted,
        totalSentences: lessonSentences.length,
        correctRate: lessonAttempts > 0 ? Math.round((lessonCorrect / lessonAttempts) * 100) : 0,
      };
    });

    const recentActivity: RecentActivity[] = (records ?? []).map((r: any) => ({
      sentenceText: r.sentences?.text ?? '',
      isCorrect: r.is_correct,
      mode: r.mode,
      createdAt: r.created_at,
    }));

    setData({
      totalSentences: sentenceList.length,
      completedSentences: completed,
      totalAttempts,
      correctRate: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
      lessonProgress,
      recentActivity,
    });
    setIsLoading(false);
  }

  return { data, isLoading };
}
