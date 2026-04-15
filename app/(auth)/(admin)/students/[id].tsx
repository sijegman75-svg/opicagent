// Design Ref: §5.4 — Admin Student Detail route (thin wrapper)
import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import StudentDetail from '@/features/dashboard/components/StudentDetail';

export default function StudentDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StudentDetail studentId={id} />;
}
