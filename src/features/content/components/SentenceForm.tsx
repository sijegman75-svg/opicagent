// Design Ref: §5.4 — Sentence creation form + image upload component
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/services/supabase';

export default function SentenceForm() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const router = useRouter();
  const [text, setText] = useState('');
  const [order, setOrder] = useState('0');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function handleCreate() {
    if (!text.trim()) {
      Alert.alert('Error', 'English sentence is required');
      return;
    }
    if (!imageUri) {
      Alert.alert('Error', 'Image is required');
      return;
    }

    setSaving(true);

    // Upload image to Supabase Storage
    const fileName = `${Date.now()}.jpg`;
    const response = await fetch(imageUri);
    const blob = await response.blob();

    const { error: uploadError } = await supabase.storage
      .from('sentences')
      .upload(fileName, blob, { contentType: 'image/jpeg' });

    if (uploadError) {
      setSaving(false);
      Alert.alert('Error', 'Image upload failed');
      return;
    }

    const { data: urlData } = supabase.storage.from('sentences').getPublicUrl(fileName);

    // Insert sentence
    const { error } = await supabase.from('sentences').insert({
      lesson_id: lessonId,
      text: text.trim(),
      image_url: urlData.publicUrl,
      order: parseInt(order) || 0,
    });

    setSaving(false);

    if (error) {
      Alert.alert('Error', 'Failed to create sentence');
    } else {
      Alert.alert('Success', 'Sentence added!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>English Sentence *</Text>
      <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="e.g. I like to eat apples" />

      <Text style={styles.label}>Image *</Text>
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <Text style={styles.imagePickerText}>Tap to select image</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Order</Text>
      <TextInput style={styles.input} value={order} onChangeText={setOrder} keyboardType="numeric" />

      <TouchableOpacity style={styles.button} onPress={handleCreate} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Creating...' : 'Add Sentence'}</Text>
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
  imagePicker: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
  },
  imagePickerText: { color: '#999', fontSize: 15 },
  preview: { width: '100%', height: '100%' },
  button: { backgroundColor: '#4285F4', padding: 14, borderRadius: 8, marginTop: 24, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
