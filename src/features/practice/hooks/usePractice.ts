// Design Ref: §4.2 — Practice state management hook
import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/services/supabase';
import { speak, createSttSession } from '@/services/speech';
import { isMatch } from '@/lib/text-matcher';
import type { Sentence, PracticeMode } from '@/types';

const MAX_ATTEMPTS = 5;

interface UsePracticeOptions {
  userId: string;
  sentence: Sentence;
  onComplete: () => void;
}

export function usePractice({ userId, sentence, onComplete }: UsePracticeOptions) {
  const [mode, setMode] = useState<PracticeMode>('guided');
  const [attempt, setAttempt] = useState(1);
  const [recognizedText, setRecognizedText] = useState('');
  const [resultCorrect, setResultCorrect] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [agentMessage, setAgentMessage] = useState('Listen and repeat after me!');
  const [sttError, setSttError] = useState<string | null>(null);

  // Keep a ref to the current STT session so we can stop/destroy it
  const sttSessionRef = useRef<ReturnType<typeof createSttSession> | null>(null);

  // Capture the current mode and attempt in refs so the STT callbacks
  // (which are created at recording-start time) always see the latest values.
  const modeRef = useRef<PracticeMode>(mode);
  const attemptRef = useRef<number>(attempt);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { attemptRef.current = attempt; }, [attempt]);

  const handleSpeak = useCallback(async () => {
    setIsSpeaking(true);
    try {
      await speak(sentence.text);
    } catch {
      // TTS error handled silently
    }
    setIsSpeaking(false);
  }, [sentence.text]);

  async function upsertProgress(
    completedMode: 'guided' | 'independent',
    isCorrect: boolean
  ) {
    const completedField =
      completedMode === 'guided' ? 'guided_completed' : 'independent_completed';
    const attemptsField =
      completedMode === 'guided' ? 'guided_attempts' : 'independent_attempts';
    const correctField =
      completedMode === 'guided' ? 'guided_correct' : 'independent_correct';

    // Fetch existing progress to compute incremented values
    const { data: existing } = await supabase
      .from('student_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('sentence_id', sentence.id)
      .maybeSingle();

    const prevAttempts = (existing as any)?.[attemptsField] ?? 0;
    const prevCorrect = (existing as any)?.[correctField] ?? 0;

    await supabase.from('student_progress').upsert(
      {
        user_id: userId,
        sentence_id: sentence.id,
        [completedField]: true,
        [attemptsField]: prevAttempts + MAX_ATTEMPTS,
        [correctField]: prevCorrect + (isCorrect ? 1 : 0),
      },
      { onConflict: 'user_id,sentence_id' }
    );
  }

  async function processRecognition(text: string) {
    const currentMode = modeRef.current;
    const currentAttempt = attemptRef.current;

    setRecognizedText(text);
    const correct = isMatch(sentence.text, text);
    setResultCorrect(correct);
    setSttError(null);

    await supabase.from('practice_records').insert({
      user_id: userId,
      sentence_id: sentence.id,
      mode: currentMode,
      attempt_number: currentAttempt,
      recognized_text: text,
      is_correct: correct,
    });

    if (correct) {
      setAgentMessage(currentMode === 'guided' ? 'Great job!' : 'Well done!');
    } else {
      setAgentMessage('Try again! Listen carefully.');
    }

    if (currentAttempt >= MAX_ATTEMPTS) {
      if (currentMode === 'guided') {
        await upsertProgress('guided', correct);
        setMode('independent');
        setAttempt(1);
        setRecognizedText('');
        setResultCorrect(null);
        setAgentMessage('Now try it on your own!');
      } else {
        await upsertProgress('independent', correct);
        onComplete();
      }
    } else {
      setAttempt((prev) => prev + 1);
    }
  }

  function handleRecordToggle() {
    if (isRecording) {
      // Stop the active STT session; result will arrive via onResult callback
      sttSessionRef.current?.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      setRecognizedText('');
      setResultCorrect(null);
      setSttError(null);

      const session = createSttSession({
        onResult: (text) => {
          setIsRecording(false);
          sttSessionRef.current = null;
          processRecognition(text);
        },
        onError: (error) => {
          setIsRecording(false);
          sttSessionRef.current = null;
          setSttError(error);
          setAgentMessage("Couldn't hear you. Please try again.");
        },
        onEnd: () => {
          // onEnd fires after onResult on success; guard against double-clearing
          setIsRecording(false);
          sttSessionRef.current = null;
        },
      });

      sttSessionRef.current = session;
      session.start();
    }
  }

  // Clean up STT session when the hook unmounts
  useEffect(() => {
    return () => {
      sttSessionRef.current?.destroy();
    };
  }, []);

  return {
    mode,
    attempt,
    maxAttempts: MAX_ATTEMPTS,
    recognizedText,
    resultCorrect,
    isRecording,
    isSpeaking,
    agentMessage,
    sttError,
    handleSpeak,
    handleRecordToggle,
  };
}
