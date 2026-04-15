// Design Ref: §2.1 — Lesson/sentence data cache
import { create } from 'zustand';
import type { Lesson, Sentence } from '@/types';

interface LessonState {
  lessons: Lesson[];
  currentLesson: Lesson | null;
  sentences: Sentence[];
  isLoading: boolean;
  setLessons: (lessons: Lesson[]) => void;
  setCurrentLesson: (lesson: Lesson | null) => void;
  setSentences: (sentences: Sentence[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useLessonStore = create<LessonState>((set) => ({
  lessons: [],
  currentLesson: null,
  sentences: [],
  isLoading: false,
  setLessons: (lessons) => set({ lessons }),
  setCurrentLesson: (currentLesson) => set({ currentLesson }),
  setSentences: (sentences) => set({ sentences }),
  setLoading: (isLoading) => set({ isLoading }),
}));
