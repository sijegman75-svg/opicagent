import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
}

export default function Button({ title, onPress, disabled, loading, variant = 'primary', style }: ButtonProps) {
  const bgColor = variant === 'primary' ? '#4285F4' : variant === 'danger' ? '#ef4444' : '#e5e7eb';
  const textColor = variant === 'secondary' ? '#333' : '#fff';

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: bgColor }, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.5 },
});
