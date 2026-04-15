// Design Ref: §4.2 — Admin dashboard data hook
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/services/supabase';
import type { UserProfile, StudentProgress } from '@/types';

export interface StudentRow extends UserProfile {
  totalAttempts: number;
  progressPercent: number;
  lastActivity: string | null;
}

type SortKey = 'name' | 'progress' | 'activity';

export function useAdminDashboard() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    setIsLoading(true);

    const [
      { data: profiles },
      { data: progress },
      { data: records },
      { count: totalSentences },
    ] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('role', 'student'),
      supabase.from('student_progress').select('user_id, guided_completed, independent_completed, guided_attempts, independent_attempts'),
      supabase.from('practice_records').select('user_id, created_at').order('created_at', { ascending: false }),
      supabase.from('sentences').select('*', { count: 'exact', head: true }),
    ]);

    const rows: StudentRow[] = (profiles ?? []).map((p: any) => {
      const userProgress = (progress ?? []).filter((pr: any) => pr.user_id === p.id);
      const completed = userProgress.filter((pr: any) => pr.guided_completed && pr.independent_completed).length;
      const attempts = userProgress.reduce((s: number, pr: any) => s + pr.guided_attempts + pr.independent_attempts, 0);
      const lastRecord = (records ?? []).find((r: any) => r.user_id === p.id);
      return {
        ...p,
        totalAttempts: attempts,
        progressPercent: (totalSentences ?? 0) > 0 ? Math.round((completed / (totalSentences ?? 1)) * 100) : 0,
        lastActivity: lastRecord?.created_at ?? null,
      };
    });

    setStudents(rows);
    setIsLoading(false);
  }

  const filtered = useMemo(() => {
    let result = students;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    result = [...result].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress') return b.progressPercent - a.progressPercent;
      if (sortBy === 'activity') {
        if (!a.lastActivity) return 1;
        if (!b.lastActivity) return -1;
        return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
      }
      return 0;
    });
    return result;
  }, [students, search, sortBy]);

  return { students, filtered, search, setSearch, sortBy, setSortBy, isLoading };
}
