-- OpicAgent Database Schema
-- Run this in your Supabase SQL Editor to set up the database
-- Design Ref: §3.3 — Database Schema

-- 사용자 프로필 (Supabase Auth 연동)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 레슨
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  "order" INT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES user_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 학습 문장
CREATE TABLE sentences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  image_url TEXT NOT NULL,
  "order" INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 연습 기록
CREATE TABLE practice_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  sentence_id UUID NOT NULL REFERENCES sentences(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('guided', 'independent')),
  attempt_number INT NOT NULL CHECK (attempt_number BETWEEN 1 AND 5),
  recognized_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 학생 진도
CREATE TABLE student_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  sentence_id UUID NOT NULL REFERENCES sentences(id) ON DELETE CASCADE,
  guided_completed BOOLEAN DEFAULT FALSE,
  independent_completed BOOLEAN DEFAULT FALSE,
  guided_attempts INT DEFAULT 0,
  guided_correct INT DEFAULT 0,
  independent_attempts INT DEFAULT 0,
  independent_correct INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, sentence_id)
);

-- RLS (Row Level Security)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentences ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_progress ENABLE ROW LEVEL SECURITY;

-- 학생: 자신의 데이터만 접근
CREATE POLICY "Students read own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Students read own records" ON practice_records
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students insert own records" ON practice_records
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students read own progress" ON student_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students upsert own progress" ON student_progress
  FOR ALL USING (auth.uid() = user_id);

-- 모든 사용자: 레슨/문장 읽기 가능
CREATE POLICY "Anyone reads lessons" ON lessons
  FOR SELECT USING (true);

CREATE POLICY "Anyone reads sentences" ON sentences
  FOR SELECT USING (true);

-- 관리자: 전체 접근
CREATE POLICY "Admins full access profiles" ON user_profiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins manage lessons" ON lessons
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins manage sentences" ON sentences
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins read all records" ON practice_records
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins read all progress" ON student_progress
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 인덱스
CREATE INDEX idx_practice_records_user ON practice_records(user_id);
CREATE INDEX idx_practice_records_sentence ON practice_records(sentence_id);
CREATE INDEX idx_student_progress_user ON student_progress(user_id);
CREATE INDEX idx_sentences_lesson ON sentences(lesson_id);

-- Auto-create profile on signup (trigger)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name, role, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'student',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
