// Design Ref: §5.4 — Content Management component
// Plan SC: SC-8 — 관리자 이미지+문장 콘텐츠 등록
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useContentManager } from '@/features/content/hooks/useContentManager';
import CsvUploader from '@/features/content/components/CsvUploader';
import type { Sentence } from '@/types';

export default function ContentManager() {
  const router = useRouter();
  const {
    lessons, selectedLessonId, setSelectedLessonId, sentences, isLoading,
    tab, setTab, loadLessons, loadSentences, deleteLesson, deleteSentence,
  } = useContentManager();
  const [showCsv, setShowCsv] = useState(false);

  function handleDeleteLesson(lessonId: string, title: string) {
    Alert.alert('Delete Lesson', `Delete "${title}" and all its sentences?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          const error = await deleteLesson(lessonId);
          if (error) Alert.alert('Error', 'Failed to delete lesson');
        },
      },
    ]);
  }

  function handleDeleteSentence(sentenceId: string) {
    Alert.alert('Delete Sentence', 'Delete this sentence?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          const error = await deleteSentence(sentenceId);
          if (error) Alert.alert('Error', 'Failed to delete sentence');
        },
      },
    ]);
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, tab === 'lessons' && styles.tabActive]}
          onPress={() => { setTab('lessons'); setSelectedLessonId(null); }}
        >
          <Text style={[styles.tabText, tab === 'lessons' && styles.tabTextActive]}>Lessons</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'sentences' && styles.tabActive]}
          onPress={() => setTab('sentences')}
        >
          <Text style={[styles.tabText, tab === 'sentences' && styles.tabTextActive]}>Sentences</Text>
        </TouchableOpacity>
      </View>

      {tab === 'lessons' && (
        <>
          <View style={styles.header}>
            <Text style={styles.title}>Lessons ({lessons.length})</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/(auth)/(admin)/content/lessons/new')}
            >
              <Text style={styles.addButtonText}>+ Add Lesson</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={lessons}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.cardContent}
                  onPress={() => { setSelectedLessonId(item.id); setTab('sentences'); }}
                >
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardMeta}>{item.sentenceCount} sentences</Text>
                </TouchableOpacity>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => router.push(`/(auth)/(admin)/content/sentences/new?lessonId=${item.id}`)}
                  >
                    <Text style={styles.actionBtnText}>+ Sentence</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteLesson(item.id, item.title)}
                  >
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={<Text style={styles.empty}>No lessons yet. Create one!</Text>}
          />
        </>
      )}

      {tab === 'sentences' && (
        <>
          {!selectedLessonId ? (
            <View style={styles.selectLesson}>
              <Text style={styles.selectLessonText}>Select a lesson first</Text>
              {lessons.map((l) => (
                <TouchableOpacity
                  key={l.id}
                  style={styles.lessonPick}
                  onPress={() => setSelectedLessonId(l.id)}
                >
                  <Text style={styles.lessonPickText}>{l.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>
                  {lessons.find((l) => l.id === selectedLessonId)?.title ?? 'Sentences'}
                </Text>
                <View style={styles.headerActions}>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => router.push(`/(auth)/(admin)/content/sentences/new?lessonId=${selectedLessonId}`)}
                  >
                    <Text style={styles.addButtonText}>+ Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: '#e8f0fe', marginLeft: 8 }]}
                    onPress={() => setShowCsv(!showCsv)}
                  >
                    <Text style={[styles.addButtonText, { color: '#4285F4' }]}>CSV Upload</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {showCsv && (
                <CsvUploader
                  lessonId={selectedLessonId}
                  onComplete={() => {
                    setShowCsv(false);
                    loadSentences(selectedLessonId);
                    loadLessons();
                  }}
                />
              )}

              <FlatList
                data={sentences}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={styles.sentenceCard}>
                    {item.image_url && (
                      <Image source={{ uri: item.image_url }} style={styles.thumbnail} />
                    )}
                    <Text style={styles.sentenceText} numberOfLines={2}>{item.text}</Text>
                    <TouchableOpacity onPress={() => handleDeleteSentence(item.id)}>
                      <Text style={styles.deleteBtnText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
                ListEmptyComponent={<Text style={styles.empty}>No sentences yet.</Text>}
              />
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#4285F4' },
  tabText: { fontSize: 15, color: '#888', fontWeight: '600' },
  tabTextActive: { color: '#4285F4' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  headerActions: { flexDirection: 'row' },
  title: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  addButton: { backgroundColor: '#4285F4', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: '#fff', borderRadius: 10, padding: 14, marginHorizontal: 16, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1a1a1a' },
  cardMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, backgroundColor: '#e8f0fe' },
  actionBtnText: { color: '#4285F4', fontSize: 12, fontWeight: '600' },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  deleteBtnText: { color: '#ef4444', fontSize: 12, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
  selectLesson: { padding: 16 },
  selectLessonText: { fontSize: 15, color: '#666', marginBottom: 12 },
  lessonPick: { backgroundColor: '#fff', padding: 14, borderRadius: 8, marginBottom: 8 },
  lessonPickText: { fontSize: 15, color: '#333', fontWeight: '600' },
  sentenceCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, marginHorizontal: 16, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  thumbnail: { width: 48, height: 48, borderRadius: 6 },
  sentenceText: { flex: 1, fontSize: 14, color: '#333' },
});
