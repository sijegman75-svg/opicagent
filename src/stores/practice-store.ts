// Design Ref: §2.1 — Practice state management
import { create } from 'zustand';
import type { PracticeMode, Sentence } from '@/types';

interface PracticeState {
  currentSentence: Sentence | null;
  sentences: Sentence[];
  currentIndex: number;
  mode: PracticeMode;
  attemptNumber: number;
  recognizedText: string;
  isCorrect: boolean | null;
  isRecording: boolean;
  isSpeaking: boolean;

  setSentences: (sentences: Sentence[]) => void;
  setCurrentIndex: (index: number) => void;
  setMode: (mode: PracticeMode) => void;
  setAttemptNumber: (num: number) => void;
  setRecognizedText: (text: string) => void;
  setIsCorrect: (correct: boolean | null) => void;
  setIsRecording: (recording: boolean) => void;
  setIsSpeaking: (speaking: boolean) => void;
  nextSentence: () => void;
  resetAttempt: () => void;
}

export const usePracticeStore = create<PracticeState>((set, get) => ({
  currentSentence: null,
  sentences: [],
  currentIndex: 0,
  mode: 'guided',
  attemptNumber: 1,
  recognizedText: '',
  isCorrect: null,
  isRecording: false,
  isSpeaking: false,

  setSentences: (sentences) =>
    set({ sentences, currentSentence: sentences[0] ?? null, currentIndex: 0 }),
  setCurrentIndex: (index) =>
    set((state) => ({ currentIndex: index, currentSentence: state.sentences[index] ?? null })),
  setMode: (mode) => set({ mode, attemptNumber: 1, recognizedText: '', isCorrect: null }),
  setAttemptNumber: (attemptNumber) => set({ attemptNumber }),
  setRecognizedText: (recognizedText) => set({ recognizedText }),
  setIsCorrect: (isCorrect) => set({ isCorrect }),
  setIsRecording: (isRecording) => set({ isRecording }),
  setIsSpeaking: (isSpeaking) => set({ isSpeaking }),
  nextSentence: () => {
    const { currentIndex, sentences } = get();
    const nextIndex = currentIndex + 1;
    if (nextIndex < sentences.length) {
      set({
        currentIndex: nextIndex,
        currentSentence: sentences[nextIndex],
        mode: 'guided',
        attemptNumber: 1,
        recognizedText: '',
        isCorrect: null,
      });
    }
  },
  resetAttempt: () => set({ recognizedText: '', isCorrect: null }),
}));
