// Design Ref: §5.3 — PracticeScreen container component
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { usePractice } from '@/features/practice/hooks/usePractice';
import ImageDisplay from './ImageDisplay';
import SentenceDisplay from './SentenceDisplay';
import AgentMessage from './AgentMessage';
import VoiceRecordButton from './VoiceRecordButton';
import RecognitionResult from './RecognitionResult';
import AttemptIndicator from './AttemptIndicator';
import ModeTransition from './ModeTransition';
import type { Sentence, PracticeMode } from '@/types';

interface PracticeScreenProps {
  sentence: Sentence;
  userId: string;
  onComplete: () => void;
  currentIndex: number;
  totalSentences: number;
}

export default function PracticeScreen({
  sentence,
  userId,
  onComplete,
  currentIndex,
  totalSentences,
}: PracticeScreenProps) {
  const {
    mode,
    attempt,
    maxAttempts,
    recognizedText,
    resultCorrect,
    isRecording,
    isSpeaking,
    agentMessage,
    sttError,
    handleSpeak,
    handleRecordToggle,
  } = usePractice({ userId, sentence, onComplete });

  // Track mode transitions to show ModeTransition overlay
  const prevModeRef = useRef<PracticeMode>(mode);
  const [showTransition, setShowTransition] = useState(false);
  const [transitionFrom, setTransitionFrom] = useState<PracticeMode>('guided');

  useEffect(() => {
    if (prevModeRef.current !== mode) {
      setTransitionFrom(prevModeRef.current);
      prevModeRef.current = mode;
      setShowTransition(true);
      const timer = setTimeout(() => setShowTransition(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  return (
    <View style={styles.wrapper}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Progress indicator */}
      <Text style={styles.progress}>{currentIndex} / {totalSentences}</Text>

      <ImageDisplay imageUrl={sentence.image_url} />
      <SentenceDisplay text={sentence.text} />
      <AgentMessage message={agentMessage} mode={mode} attempt={attempt} maxAttempts={maxAttempts} />

      {mode === 'guided' && (
        <TouchableOpacity style={styles.speakButton} onPress={handleSpeak} disabled={isSpeaking}>
          <Text style={styles.speakButtonText}>{isSpeaking ? 'Speaking...' : 'Listen'}</Text>
        </TouchableOpacity>
      )}

      {sttError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>Microphone error. Please try again.</Text>
        </View>
      )}

      {recognizedText !== '' && resultCorrect !== null && (
        <RecognitionResult recognizedText={recognizedText} isCorrect={resultCorrect} />
      )}

      <VoiceRecordButton isRecording={isRecording} onPress={handleRecordToggle} />
      <AttemptIndicator current={attempt} max={maxAttempts} />
    </ScrollView>
    <ModeTransition fromMode={transitionFrom} toMode={mode} visible={showTransition} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, alignItems: 'center' },
  progress: { fontSize: 13, color: '#888', fontWeight: '600', alignSelf: 'flex-end', marginBottom: 8 },
  speakButton: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  speakButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  errorBanner: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    width: '100%',
  },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
});
