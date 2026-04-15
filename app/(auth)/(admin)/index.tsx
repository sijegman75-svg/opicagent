// Design Ref: §5.4 — Admin Dashboard route (thin wrapper)
// Plan SC: SC-6 — 관리자 대시보드에서 전체 학생 진도 확인
import React from 'react';
import AdminDashboard from '@/features/dashboard/components/AdminDashboard';

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
