// Design Ref: §5.3 — Mode transition UI when switching guided → independent
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import type { PracticeMode } from '@/types';

interface ModeTransitionProps {
  fromMode: PracticeMode;
  toMode: PracticeMode;
  visible: boolean;
}

export default function ModeTransition({ fromMode, toMode, visible }: ModeTransitionProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
    }
  }, [visible]);

  if (!visible) return null;

  const modeLabel = (mode: PracticeMode) =>
    mode === 'guided' ? 'Guided Mode' : 'Independent Mode';

  return (
    <Animated.View
      style={[
        styles.overlay,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.card}>
        <View style={styles.modeRow}>
          <View style={[styles.modeBadge, styles.modeBadgeFrom]}>
            <Text style={styles.modeBadgeText}>{modeLabel(fromMode)}</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
          <View style={[styles.modeBadge, styles.modeBadgeTo]}>
            <Text style={styles.modeBadgeText}>{modeLabel(toMode)}</Text>
          </View>
        </View>
        <Text style={styles.headline}>Now try it on your own!</Text>
        <Text style={styles.subtitle}>
          You have heard the sentence. Speak it from memory without listening first.
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    zIndex: 10,
    padding: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    width: '100%',
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  modeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  modeBadgeFrom: { backgroundColor: '#e8f0fe' },
  modeBadgeTo: { backgroundColor: '#d1fae5' },
  modeBadgeText: { fontSize: 13, fontWeight: '600', color: '#1a1a1a' },
  arrow: { fontSize: 20, color: '#4285F4', fontWeight: '700' },
  headline: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
