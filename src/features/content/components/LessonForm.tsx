// Design Ref: §5.4 — Lesson creation form component
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/auth-store';

export default function LessonForm() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState('0');
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('lessons').insert({
      title: title.trim(),
      description: description.trim() || null,
      order: parseInt(order) || 0,
      created_by: user!.id,
    });
    setSaving(false);

    if (error) {
      Alert.alert('Error', 'Failed to create lesson');
    } else {
      Alert.alert('Success', 'Lesson created!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Title *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Lesson title" />

      <Text style={styles.label}>Description</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Optional description" multiline />

      <Text style={styles.label}>Order</Text>
      <TextInput style={styles.input} value={order} onChangeText={setOrder} keyboardType="numeric" />

      <TouchableOpacity style={styles.button} onPress={handleCreate} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Creating...' : 'Create Lesson'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  button: { backgroundColor: '#4285F4', padding: 14, borderRadius: 8, marginTop: 24, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
