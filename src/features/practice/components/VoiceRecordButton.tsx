import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, View, StyleSheet, Animated } from 'react-native';

interface VoiceRecordButtonProps {
  isRecording: boolean;
  onPress: () => void;
}

export default function VoiceRecordButton({ isRecording, onPress }: VoiceRecordButtonProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  return (
    <View style={styles.wrapper}>
      {isRecording && (
        <Animated.View style={[styles.pulse, { transform: [{ scale: pulseAnim }] }]} />
      )}
      <TouchableOpacity
        style={[styles.button, isRecording && styles.recording]}
        onPress={onPress}
      >
        <Text style={styles.text}>{isRecording ? '⏹ Stop' : '🎙️ Record'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
  pulse: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  button: {
    backgroundColor: '#ef4444',
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recording: { backgroundColor: '#dc2626' },
  text: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
