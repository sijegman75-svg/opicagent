// Design Ref: §5.4 — CSV bulk upload for sentences
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/services/supabase';

interface CsvRow {
  text: string;
  image_url: string;
  order: number;
}

interface CsvUploaderProps {
  lessonId: string;
  onComplete: () => void;
}

function parseCsv(content: string): CsvRow[] {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];

  const header = lines[0].toLowerCase();
  const hasHeader = header.includes('text') || header.includes('sentence');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines
    .map((line, i) => {
      const parts = line.split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
      if (parts.length < 2) return null;
      return {
        text: parts[0],
        image_url: parts[1],
        order: parts[2] ? parseInt(parts[2]) : i,
      };
    })
    .filter(Boolean) as CsvRow[];
}

export default function CsvUploader({ lessonId, onComplete }: CsvUploaderProps) {
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number } | null>(null);

  async function pickFile() {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'text/*' });
      if (res.canceled || !res.assets?.[0]) return;

      const file = res.assets[0];
      const response = await fetch(file.uri);
      const text = await response.text();
      const parsed = parseCsv(text);

      if (parsed.length === 0) {
        Alert.alert('Error', 'No valid rows found in CSV. Format: text,image_url,order');
        return;
      }
      setRows(parsed);
      setResult(null);
    } catch {
      Alert.alert('Error', 'Failed to read CSV file');
    }
  }

  async function handleUpload() {
    if (rows.length === 0) return;
    setUploading(true);

    let success = 0;
    let failed = 0;

    for (const row of rows) {
      const { error } = await supabase.from('sentences').insert({
        lesson_id: lessonId,
        text: row.text,
        image_url: row.image_url,
        order: row.order,
      });
      if (error) failed++;
      else success++;
    }

    setResult({ success, failed });
    setUploading(false);

    if (failed === 0) {
      Alert.alert('Success', `${success} sentences uploaded!`, [
        { text: 'OK', onPress: onComplete },
      ]);
    } else {
      Alert.alert('Partial Upload', `${success} succeeded, ${failed} failed`);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.pickButton} onPress={pickFile}>
        <Text style={styles.pickButtonText}>Select CSV File</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>CSV format: text, image_url, order (optional)</Text>

      {rows.length > 0 && (
        <>
          <Text style={styles.preview}>Preview ({rows.length} rows)</Text>
          <FlatList
            data={rows.slice(0, 5)}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.rowText} numberOfLines={1}>{item.text}</Text>
                <Text style={styles.rowOrder}>#{item.order}</Text>
              </View>
            )}
            style={styles.list}
          />
          {rows.length > 5 && <Text style={styles.more}>...and {rows.length - 5} more</Text>}

          <TouchableOpacity style={styles.uploadButton} onPress={handleUpload} disabled={uploading}>
            <Text style={styles.uploadButtonText}>
              {uploading ? 'Uploading...' : `Upload ${rows.length} Sentences`}
            </Text>
          </TouchableOpacity>
        </>
      )}

      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultText}>
            ✅ {result.success} succeeded  {result.failed > 0 ? `❌ ${result.failed} failed` : ''}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  pickButton: { backgroundColor: '#e8f0fe', padding: 14, borderRadius: 8, alignItems: 'center' },
  pickButtonText: { color: '#4285F4', fontWeight: '600', fontSize: 15 },
  hint: { fontSize: 12, color: '#999', marginTop: 8, textAlign: 'center' },
  preview: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 8 },
  list: { maxHeight: 200 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  rowText: { flex: 1, fontSize: 14, color: '#333' },
  rowOrder: { fontSize: 12, color: '#888', marginLeft: 8 },
  more: { fontSize: 12, color: '#888', textAlign: 'center', marginTop: 4 },
  uploadButton: { backgroundColor: '#4285F4', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  uploadButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  resultBox: { marginTop: 12, padding: 12, backgroundColor: '#f0fdf4', borderRadius: 8 },
  resultText: { fontSize: 14, color: '#333', textAlign: 'center' },
});
