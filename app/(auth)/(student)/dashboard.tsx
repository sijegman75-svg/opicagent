// Design Ref: §5.4 — Student Dashboard route (thin wrapper)
// Plan SC: SC-7 — 학생 개인 페이지에서 학습 이력 확인
import React from 'react';
import { useAuthStore } from '@/stores/auth-store';
import StudentDashboard from '@/features/dashboard/components/StudentDashboard';

export default function StudentDashboardPage() {
  const user = useAuthStore((s) => s.user);
  return <StudentDashboard userId={user?.id} />;
}
