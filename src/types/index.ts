// Design Ref: §3.1 — Entity Definition

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  avatar_url: string | null;
  created_at: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string | null;
  order: number;
  created_by: string;
  created_at: string;
}

export interface Sentence {
  id: string;
  lesson_id: string;
  text: string;
  image_url: string;
  order: number;
  created_at: string;
}

export interface PracticeRecord {
  id: string;
  user_id: string;
  sentence_id: string;
  mode: 'guided' | 'independent';
  attempt_number: number;
  recognized_text: string;
  is_correct: boolean;
  created_at: string;
}

export interface StudentProgress {
  id: string;
  user_id: string;
  sentence_id: string;
  guided_completed: boolean;
  independent_completed: boolean;
  guided_attempts: number;
  guided_correct: number;
  independent_attempts: number;
  independent_correct: number;
  updated_at: string;
}

export type PracticeMode = 'guided' | 'independent';

export interface AppError {
  code: string;
  message: string;
  retry?: boolean;
}
