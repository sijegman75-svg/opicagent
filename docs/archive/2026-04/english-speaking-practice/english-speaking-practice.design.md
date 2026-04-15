# English Speaking Practice App Design Document

> **Summary**: AI 에이전트 기반 영어 말하기 연습 모바일 앱 상세 설계
>
> **Project**: OpicAgent
> **Version**: 0.1.0
> **Author**: sijeg
> **Date**: 2026-04-08
> **Status**: Draft
> **Planning Doc**: [english-speaking-practice.plan.md](../../01-plan/features/english-speaking-practice.plan.md)

---

## Context Anchor

| Key | Value |
|-----|-------|
| **WHY** | 영어 말하기 반복 연습에 즉각적 피드백과 진도 추적 기능이 부재 |
| **WHO** | 영어 말하기 연습이 필요한 학생 + 학습 관리가 필요한 관리자(교사) |
| **RISK** | 모바일 환경에서 STT 정확도 및 TTS 품질이 학습 경험을 좌우함 |
| **SUCCESS** | 가이드/독립 모드 학습 흐름 완성, 음성인식 정확도 80%+, 관리자/학생 대시보드 작동 |
| **SCOPE** | Phase 1: 핵심 학습 흐름 + 인증 → Phase 2: 대시보드 + 콘텐츠 관리 → Phase 3: 고도화 |

---

## 1. Overview

### 1.1 Design Goals

- 학습 흐름(가이드 → 독립 모드)을 직관적이고 끊김 없이 구현
- TTS/STT를 네이티브 수준으로 통합하여 자연스러운 음성 상호작용
- Feature 기반 모듈화로 기능별 독립 개발/유지보수 가능
- 학생/관리자 역할에 따른 화면 분리 및 접근 제어

### 1.2 Design Principles

- **Feature Modularity**: 각 기능(practice, dashboard, content, auth)을 독립 모듈로 관리
- **Service Abstraction**: TTS/STT, Supabase 등 외부 의존성을 서비스 레이어로 추상화
- **Progressive Learning UX**: 가이드 → 독립 모드의 단계적 전환으로 학습 부담 최소화
- **Role-Based Access**: 학생/관리자 역할에 따른 라우팅 및 데이터 접근 분리

---

## 2. Architecture Options (v1.7.0)

### 2.0 Architecture Comparison

| Criteria | Option A: Minimal | Option B: Clean | Option C: Pragmatic |
|----------|:-:|:-:|:-:|
| **Approach** | Flat structure, all in app/ | Strict layer separation | Feature-based + shared services |
| **New Files** | ~25 | ~45 | ~35 |
| **Complexity** | Low | High | Medium |
| **Maintainability** | Low | High | High |
| **Effort** | Low | High | Medium |
| **Risk** | Coupling risk | Over-engineering | Balanced |

**Selected**: Option C — **Rationale**: Feature 기반 모듈화로 각 기능을 독립적으로 개발/테스트 가능하면서도, 과도한 추상화 없이 실용적 구조 유지

### 2.1 Component Diagram

```
┌─────────────────────────────────────────────────────┐
│                    Mobile App (Expo)                  │
├─────────────────────────────────────────────────────┤
│  app/ (Expo Router)                                  │
│  ├── login.tsx                                       │
│  ├── (auth)/(student)/practice/                      │
│  ├── (auth)/(student)/dashboard/                     │
│  ├── (auth)/(admin)/dashboard/                       │
│  └── (auth)/(admin)/content/                         │
├─────────────────────────────────────────────────────┤
│  src/features/           │  src/services/            │
│  ├── practice/           │  ├── supabase.ts          │
│  │   ├── components/     │  ├── speech.ts (TTS/STT)  │
│  │   ├── hooks/          │  └── text-matcher.ts      │
│  │   └── types.ts        │                           │
│  ├── dashboard/          │  src/stores/               │
│  ├── content/            │  ├── auth-store.ts         │
│  └── auth/               │  ├── practice-store.ts     │
│                          │  └── lesson-store.ts       │
├─────────────────────────────────────────────────────┤
│  src/components/ (shared UI)                         │
│  src/types/ (shared types)                           │
├─────────────────────────────────────────────────────┤
│                    Supabase (BaaS)                    │
│  ├── Auth (Google OAuth)                             │
│  ├── Database (PostgreSQL)                           │
│  └── Storage (Images)                                │
└─────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

```
[학습 흐름]
이미지+문장 로드 → TTS 재생 → 학생 음성 녹음(STT) → 텍스트 매칭 평가
→ 결과 표시 → practice_records 저장 → student_progress 업데이트
→ (5회 완료) → 모드 전환 또는 다음 문장

[인증 흐름]
Google OAuth → Supabase Auth → JWT Token → Role 확인 → 라우팅 분기

[콘텐츠 관리]
관리자 → 이미지 업로드(Storage) → 문장 입력/CSV → lessons/sentences 테이블 저장
```

### 2.3 Dependencies

| Component | Depends On | Purpose |
|-----------|-----------|---------|
| PracticeScreen | speech.ts, supabase.ts | TTS/STT 호출, 결과 저장 |
| StudentDashboard | supabase.ts | 진도 데이터 조회 |
| AdminDashboard | supabase.ts | 전체 학생 데이터 조회 |
| ContentManager | supabase.ts (Storage + DB) | 이미지 업로드, 문장 관리 |
| AuthProvider | supabase.ts | Google OAuth, 세션 관리 |

---

## 3. Data Model

### 3.1 Entity Definition

```typescript
// 사용자 프로필 (Supabase Auth 확장)
interface UserProfile {
  id: string;              // Supabase Auth UID
  email: string;
  name: string;
  role: 'student' | 'admin';
  avatar_url: string | null;
  created_at: string;
}

// 레슨 (단원)
interface Lesson {
  id: string;
  title: string;
  description: string | null;
  order: number;
  created_by: string;      // admin user ID
  created_at: string;
}

// 학습 문장
interface Sentence {
  id: string;
  lesson_id: string;
  text: string;             // 영어 문장
  image_url: string;        // Supabase Storage URL
  order: number;
  created_at: string;
}

// 연습 기록 (개별 시도)
interface PracticeRecord {
  id: string;
  user_id: string;
  sentence_id: string;
  mode: 'guided' | 'independent';
  attempt_number: number;   // 1~5
  recognized_text: string;  // STT 결과
  is_correct: boolean;
  created_at: string;
}

// 학생 진도 (문장별 요약)
interface StudentProgress {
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
```

### 3.2 Entity Relationships

```
[UserProfile] 1 ──── N [PracticeRecord]
[UserProfile] 1 ──── N [StudentProgress]
[Lesson] 1 ──── N [Sentence]
[Sentence] 1 ──── N [PracticeRecord]
[Sentence] 1 ──── N [StudentProgress]
[UserProfile(admin)] 1 ──── N [Lesson] (created_by)
```

### 3.3 Database Schema

```sql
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

-- RLS (Row Level Security) 정책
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
```

---

## 4. API Specification

> Supabase Client SDK를 사용하므로 별도 REST API 서버 없음. Client에서 직접 Supabase 호출.

### 4.1 Supabase Client Operations

| Operation | Table | Method | Auth | Role |
|-----------|-------|--------|------|------|
| 레슨 목록 조회 | lessons | `select().order('order')` | Required | All |
| 레슨별 문장 조회 | sentences | `select().eq('lesson_id', id).order('order')` | Required | All |
| 연습 기록 저장 | practice_records | `insert()` | Required | Student |
| 진도 조회/갱신 | student_progress | `upsert()` | Required | Student |
| 학생 진도 전체 조회 | student_progress + user_profiles | `select().join()` | Required | Admin |
| 레슨 생성 | lessons | `insert()` | Required | Admin |
| 문장 생성 | sentences | `insert()` | Required | Admin |
| 이미지 업로드 | storage.sentences | `upload()` | Required | Admin |
| 사용자 프로필 조회 | user_profiles | `select().eq('id', uid)` | Required | All |

### 4.2 Key Service Functions

```typescript
// services/supabase.ts
export const supabase = createClient(URL, ANON_KEY);

// features/practice/hooks/usePractice.ts
async function savePracticeRecord(record: Omit<PracticeRecord, 'id' | 'created_at'>): Promise<void>
async function upsertProgress(userId: string, sentenceId: string, update: Partial<StudentProgress>): Promise<void>
async function getSentencesByLesson(lessonId: string): Promise<Sentence[]>

// features/dashboard/hooks/useStudentDashboard.ts
async function getMyProgress(userId: string): Promise<StudentProgress[]>
async function getMyStats(userId: string): Promise<{ totalAttempts: number; correctRate: number; completedSentences: number }>

// features/dashboard/hooks/useAdminDashboard.ts
async function getAllStudentsProgress(): Promise<(UserProfile & { progress: StudentProgress[] })[]>
async function getStudentDetail(studentId: string): Promise<{ profile: UserProfile; records: PracticeRecord[]; progress: StudentProgress[] }>

// features/content/hooks/useContentManager.ts
async function createLesson(lesson: Omit<Lesson, 'id' | 'created_at'>): Promise<Lesson>
async function createSentence(sentence: Omit<Sentence, 'id' | 'created_at'>, imageFile: File): Promise<Sentence>
async function bulkCreateSentences(lessonId: string, csvData: CSVRow[]): Promise<Sentence[]>
```

---

## 5. UI/UX Design

### 5.1 Screen Layout — Practice Screen (핵심 화면)

```
┌─────────────────────────────────┐
│  ← Back     Lesson Title    1/10│  ← 진행률 (현재/전체 문장)
├─────────────────────────────────┤
│                                 │
│   ┌───────────────────────┐     │
│   │                       │     │
│   │     [  이미지  ]       │     │
│   │                       │     │
│   └───────────────────────┘     │
│                                 │
│   "I like to eat apples"        │  ← 영어 문장
│                                 │
│   ┌───────────────────────┐     │
│   │  🔊 따라해보세요       │     │  ← 에이전트 안내 메시지
│   │  (Attempt 2/5)         │     │  ← 시도 횟수
│   └───────────────────────┘     │
│                                 │
│   ┌───────────────────────┐     │
│   │  "I like to eat apple" │     │  ← STT 인식 결과
│   │  ❌ 다시 시도해보세요    │     │  ← 평가 결과
│   └───────────────────────┘     │
│                                 │
│        🎙️ [  녹음  ]           │  ← 음성 녹음 버튼
│                                 │
│   ● ● ● ○ ○                    │  ← 시도 진행 표시 (5회)
└─────────────────────────────────┘
```

### 5.2 User Flow

```
[로그인] → Google OAuth
    │
    ├─ (Student) → [학생 홈]
    │                ├─ [레슨 목록] → [레슨 상세 (문장 목록)]
    │                │                    └─ [학습 화면]
    │                │                         ├─ 가이드 모드 (5회)
    │                │                         │   ├─ TTS 재생
    │                │                         │   ├─ 🎙️ 녹음 → STT → 평가
    │                │                         │   └─ 맞으면 다음 / 틀리면 재시도
    │                │                         └─ 독립 모드 (5회)
    │                │                              ├─ 🎙️ 녹음 → STT → 평가
    │                │                              └─ 5회 완료 → 다음 문장
    │                └─ [내 학습 현황]
    │                     ├─ 전체 진도율
    │                     ├─ 레슨별 완료율
    │                     └─ 문장별 정답률
    │
    └─ (Admin) → [관리자 대시보드]
                    ├─ [학생 목록] → [학생 상세]
                    │                  ├─ 진도 그래프
                    │                  └─ 연습 이력
                    └─ [콘텐츠 관리]
                         ├─ [레슨 관리] → 생성/수정/삭제
                         └─ [문장 관리] → 개별 등록 / CSV 업로드
```

### 5.3 Component List

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `PracticeScreen` | `features/practice/components/` | 학습 화면 메인 컨테이너 |
| `ImageDisplay` | `features/practice/components/` | 이미지 표시 카드 |
| `SentenceDisplay` | `features/practice/components/` | 영어 문장 표시 |
| `AgentMessage` | `features/practice/components/` | 에이전트 안내 메시지 (따라해보세요 등) |
| `VoiceRecordButton` | `features/practice/components/` | 음성 녹음 버튼 (STT 시작/중지) |
| `RecognitionResult` | `features/practice/components/` | STT 결과 + 맞음/틀림 표시 |
| `AttemptIndicator` | `features/practice/components/` | 시도 진행 표시 (●●●○○) |
| `ModeTransition` | `features/practice/components/` | 가이드→독립 모드 전환 안내 |
| `LessonList` | `features/practice/components/` | 레슨 목록 |
| `SentenceList` | `features/practice/components/` | 레슨 내 문장 목록 |
| `StudentDashboard` | `features/dashboard/components/` | 학생 개인 대시보드 |
| `ProgressChart` | `features/dashboard/components/` | 진도 차트 |
| `LessonProgressCard` | `features/dashboard/components/` | 레슨별 진도 카드 |
| `AdminDashboard` | `features/dashboard/components/` | 관리자 대시보드 |
| `StudentTable` | `features/dashboard/components/` | 학생 목록 테이블 |
| `StudentDetail` | `features/dashboard/components/` | 학생 상세 페이지 |
| `ContentManager` | `features/content/components/` | 콘텐츠 관리 메인 |
| `LessonForm` | `features/content/components/` | 레슨 생성/편집 폼 |
| `SentenceForm` | `features/content/components/` | 문장+이미지 등록 폼 |
| `CsvUploader` | `features/content/components/` | CSV 대량 업로드 |
| `LoginScreen` | `features/auth/components/` | 구글 로그인 화면 |
| `AuthProvider` | `features/auth/components/` | 인증 상태 관리 Provider |

### 5.4 Page UI Checklist

#### Login Page
- [ ] Button: Google 소셜 로그인 버튼 (Google 아이콘 + "Sign in with Google")
- [ ] Display: 앱 로고 및 타이틀
- [ ] Display: 로딩 스피너 (로그인 진행 중)
- [ ] Display: 에러 메시지 (로그인 실패 시)

#### Student Home (레슨 목록)
- [ ] List: 레슨 카드 목록 (title, description, 진도 퍼센트)
- [ ] Badge: 각 레슨의 완료율 퍼센트 배지
- [ ] Navigation: 레슨 탭 시 문장 목록으로 이동
- [ ] Display: 전체 진도 요약 (상단 바)

#### Sentence List (레슨 상세)
- [ ] List: 문장 카드 목록 (문장 텍스트, 썸네일, 완료 상태)
- [ ] Badge: 완료 (✅ guided+independent), 진행 중 (🔄), 미시작 (○)
- [ ] Button: 문장 탭 시 학습 화면으로 이동
- [ ] Display: 레슨 제목 헤더

#### Practice Screen (학습 화면)
- [ ] Image: 문장에 해당하는 이미지 (상단 60% 영역)
- [ ] Text: 영어 문장 표시 (이미지 하단, 큰 글씨)
- [ ] Text: 에이전트 안내 메시지 ("따라해보세요" / "잘했어요!" / "다시 해보세요" / "혼자 해보세요")
- [ ] Text: 현재 모드 표시 (Guided Mode / Independent Mode)
- [ ] Text: 시도 횟수 (Attempt N/5)
- [ ] Button: 🔊 문장 듣기 (TTS 재생, 가이드 모드)
- [ ] Button: 🎙️ 녹음 시작/중지 (탭하여 토글)
- [ ] Display: STT 인식 결과 텍스트
- [ ] Display: 평가 결과 (✅ 맞음 / ❌ 틀림 + 피드백)
- [ ] Indicator: 시도 진행 표시 (●●●○○, 5개 점)
- [ ] Display: 진행률 (현재 문장 번호 / 전체 문장 수)
- [ ] Button: 다음 문장 (독립 모드 5회 완료 시 활성화)
- [ ] Animation: 녹음 중 파형 애니메이션

#### Student Dashboard (학생 개인 페이지)
- [ ] Display: 전체 진도율 (N/M 문장 완료, 퍼센트)
- [ ] Chart: 레슨별 완료율 막대 그래프
- [ ] List: 레슨별 진도 카드 (레슨명, 완료/전체 문장, 정답률)
- [ ] Display: 총 연습 횟수
- [ ] Display: 평균 정답률
- [ ] Display: 최근 학습 활동 (최근 5개)

#### Admin Dashboard (관리자 대시보드)
- [ ] Table: 학생 목록 (이름, 이메일, 전체 진도율, 총 연습 횟수, 최근 활동일)
- [ ] Sort: 이름순, 진도율순, 활동일순
- [ ] Search: 학생 이름/이메일 검색
- [ ] Navigation: 학생 행 탭 시 학생 상세로 이동
- [ ] Display: 전체 학생 수, 평균 진도율 요약 (상단)

#### Admin Student Detail (학생 상세)
- [ ] Display: 학생 프로필 (이름, 이메일, 가입일)
- [ ] Chart: 레슨별 진도 막대 그래프
- [ ] List: 문장별 연습 기록 (문장, 시도 횟수, 정답률, 최근 시도일)
- [ ] Display: 종합 통계 (총 연습, 정답률, 완료 문장)

#### Content Management (콘텐츠 관리)
- [ ] Tab: 레슨 관리 / 문장 관리 탭
- [ ] List: 레슨 목록 (제목, 문장 수, 생성일)
- [ ] Button: 레슨 추가
- [ ] Form: 레슨 생성 폼 (제목, 설명, 순서)
- [ ] Button: 레슨 편집/삭제
- [ ] List: 문장 목록 (레슨 선택 후, 문장 텍스트, 이미지 썸네일)
- [ ] Button: 문장 추가
- [ ] Form: 문장 등록 폼 (영어 문장 입력, 이미지 업로드, 순서)
- [ ] Button: CSV 업로드 (파일 선택 → 미리보기 → 확인)
- [ ] Display: CSV 업로드 결과 (성공/실패 건수)

---

## 6. Error Handling

### 6.1 Error Scenarios

| Scenario | Handling | User Message |
|----------|----------|-------------|
| STT 인식 실패 | 재시도 안내, 시도 횟수 차감 안 함 | "음성을 인식하지 못했어요. 다시 말해보세요." |
| TTS 재생 실패 | 재시도 버튼 표시 | "음성 재생에 문제가 있어요. 다시 시도해주세요." |
| 네트워크 오류 | 오프라인 안내, 재시도 | "인터넷 연결을 확인해주세요." |
| Supabase 저장 실패 | 로컬 큐에 저장, 재연결 시 동기화 | "데이터 저장 중 문제가 발생했어요. 자동으로 재시도합니다." |
| 구글 로그인 실패 | 에러 메시지 표시 | "로그인에 실패했어요. 다시 시도해주세요." |
| 이미지 로딩 실패 | 플레이스홀더 표시 | 기본 이미지 아이콘 표시 |
| 마이크 권한 거부 | 설정으로 유도 | "마이크 권한이 필요해요. 설정에서 허용해주세요." |

### 6.2 Error Response Format

```typescript
interface AppError {
  code: string;         // 'STT_FAILED' | 'TTS_FAILED' | 'NETWORK_ERROR' | ...
  message: string;      // 사용자 친화적 메시지
  retry?: boolean;      // 재시도 가능 여부
}
```

---

## 7. Security Considerations

- [x] Supabase RLS로 행 수준 보안 적용 (학생은 자기 데이터만, 관리자는 전체)
- [x] Google OAuth 2.0 기반 인증 (비밀번호 직접 관리 안 함)
- [x] 환경 변수로 API 키 관리 (EXPO_PUBLIC_ prefix)
- [x] Supabase Storage 버킷 정책으로 이미지 접근 제어
- [ ] 입력 검증: 문장 텍스트 길이 제한, 이미지 파일 크기/형식 제한
- [ ] Rate Limiting: Supabase 기본 제한 활용

---

## 8. Test Plan

### 8.1 Test Scope

| Type | Target | Tool | Phase |
|------|--------|------|-------|
| L1: API Tests | Supabase CRUD 작동 확인 | Supabase Client 직접 테스트 | Do |
| L2: UI Action Tests | 각 화면 UI 요소 검증 | Detox / Maestro | Do |
| L3: E2E Tests | 전체 학습 흐름 | Maestro | Do |

### 8.2 L1: API Test Scenarios

| # | Operation | Test Description | Expected Result |
|---|----------|-----------------|----------------|
| 1 | lessons.select() | 레슨 목록 조회 | 배열 반환, order 정렬 |
| 2 | sentences.select().eq('lesson_id') | 레슨별 문장 조회 | 해당 레슨 문장만 반환 |
| 3 | practice_records.insert() | 연습 기록 저장 | 저장 성공, id 반환 |
| 4 | student_progress.upsert() | 진도 업데이트 | 기존 레코드 업데이트 또는 새로 생성 |
| 5 | RLS: 학생이 타인 데이터 접근 | 다른 학생 진도 조회 시도 | 빈 결과 반환 |
| 6 | RLS: 관리자 전체 접근 | 전체 학생 진도 조회 | 모든 학생 데이터 반환 |

### 8.3 L2: UI Action Test Scenarios

| # | Page | Action | Expected Result |
|---|------|--------|----------------|
| 1 | Login | Google 로그인 탭 | 인증 흐름 시작, 성공 시 홈 이동 |
| 2 | Lesson List | 레슨 카드 탭 | 문장 목록 화면 이동 |
| 3 | Practice | 🔊 듣기 버튼 탭 | TTS 재생 시작 |
| 4 | Practice | 🎙️ 녹음 버튼 탭 | STT 시작, 인식 결과 표시 |
| 5 | Practice | 5회 가이드 완료 | 독립 모드로 전환 |
| 6 | Practice | 5회 독립 완료 | 다음 문장으로 이동 |
| 7 | Admin Content | CSV 업로드 | 문장 일괄 생성, 결과 표시 |

### 8.4 L3: E2E Scenario Test Scenarios

| # | Scenario | Steps | Success Criteria |
|---|----------|-------|-----------------|
| 1 | 전체 학습 흐름 | 로그인 → 레슨 선택 → 문장 선택 → 가이드 5회 → 독립 5회 → 다음 문장 | 진도 업데이트 확인 |
| 2 | 관리자 콘텐츠 등록 | 로그인(admin) → 레슨 생성 → 문장+이미지 등록 → 학생으로 확인 | 등록된 콘텐츠 표시 |
| 3 | 대시보드 확인 | 학습 완료 후 → 학생 대시보드 → 진도 확인 / 관리자 대시보드 → 학생 데이터 확인 | 데이터 일치 |

### 8.5 Seed Data Requirements

| Entity | Minimum Count | Key Fields Required |
|--------|:------------:|---------------------|
| user_profiles | 3 | 2 students + 1 admin |
| lessons | 2 | title, order |
| sentences | 5 per lesson | text, image_url, order |
| practice_records | 10 | 다양한 mode, is_correct 조합 |
| student_progress | 5 | guided/independent 완료 상태 혼합 |

---

## 9. Clean Architecture

### 9.1 Layer Structure

| Layer | Responsibility | Location |
|-------|---------------|----------|
| **Presentation** | 화면 라우팅, UI 컴포넌트 | `app/`, `src/features/*/components/` |
| **Application** | 비즈니스 로직, 상태 관리, 커스텀 훅 | `src/features/*/hooks/`, `src/stores/` |
| **Domain** | 엔티티 타입, 비즈니스 규칙 (텍스트 매칭 등) | `src/types/`, `src/lib/text-matcher.ts` |
| **Infrastructure** | Supabase 클라이언트, TTS/STT 서비스 | `src/services/` |

### 9.2 Dependency Rules

```
Presentation (app/, components/)
    → Application (hooks/, stores/)
        → Domain (types/)
        → Infrastructure (services/)
```

### 9.3 This Feature's Layer Assignment

| Component | Layer | Location |
|-----------|-------|----------|
| PracticeScreen, AdminDashboard 등 | Presentation | `src/features/*/components/` |
| usePractice, useAdminDashboard 등 | Application | `src/features/*/hooks/` |
| Sentence, PracticeRecord 등 타입 | Domain | `src/types/` |
| textMatcher (유사도 비교) | Domain | `src/lib/text-matcher.ts` |
| supabase client | Infrastructure | `src/services/supabase.ts` |
| speech (TTS/STT) | Infrastructure | `src/services/speech.ts` |

---

## 10. Coding Convention Reference

### 10.1 Naming Conventions

| Target | Rule | Example |
|--------|------|---------|
| Components | PascalCase | `PracticeScreen`, `VoiceRecordButton` |
| Hooks | camelCase, use- prefix | `usePractice`, `useAuth` |
| Stores | camelCase, -store suffix | `auth-store.ts`, `practice-store.ts` |
| Types/Interfaces | PascalCase | `Sentence`, `PracticeRecord` |
| Files (component) | PascalCase.tsx | `PracticeScreen.tsx` |
| Files (utility) | kebab-case.ts | `text-matcher.ts` |
| Folders | kebab-case | `features/practice/` |

### 10.2 Import Order

```typescript
// 1. React / Expo
import { useState } from 'react';
import { View, Text } from 'react-native';

// 2. 3rd-party
import { useStore } from 'zustand';

// 3. Internal (@/)
import { supabase } from '@/services/supabase';
import { Button } from '@/components/ui';

// 4. Relative
import { usePractice } from './hooks/usePractice';

// 5. Types
import type { Sentence } from '@/types';
```

### 10.3 Environment Variables

| Variable | Purpose | Scope |
|----------|---------|-------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | Client |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase 공개 키 | Client |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth 클라이언트 ID | Client |

---

## 11. Implementation Guide

### 11.1 File Structure

```
opicagent/
├── app/
│   ├── _layout.tsx                          # Root layout (AuthProvider)
│   ├── login.tsx                            # 로그인 화면
│   └── (auth)/
│       ├── _layout.tsx                      # Auth guard layout
│       ├── (student)/
│       │   ├── _layout.tsx                  # Student tab layout
│       │   ├── index.tsx                    # 학생 홈 (레슨 목록)
│       │   ├── lessons/[id].tsx             # 레슨 상세 (문장 목록)
│       │   ├── practice/[sentenceId].tsx    # 학습 화면
│       │   └── dashboard.tsx               # 학생 대시보드
│       └── (admin)/
│           ├── _layout.tsx                  # Admin tab layout
│           ├── index.tsx                    # 관리자 대시보드
│           ├── students/[id].tsx            # 학생 상세
│           └── content/
│               ├── index.tsx               # 콘텐츠 관리 메인
│               ├── lessons/new.tsx          # 레슨 생성
│               └── sentences/new.tsx        # 문장 등록
├── src/
│   ├── components/
│   │   └── ui/                             # 공통 UI (Button, Card, Input 등)
│   ├── features/
│   │   ├── practice/
│   │   │   ├── components/
│   │   │   │   ├── PracticeScreen.tsx       # 학습 화면 메인
│   │   │   │   ├── ImageDisplay.tsx         # 이미지 표시
│   │   │   │   ├── SentenceDisplay.tsx      # 문장 표시
│   │   │   │   ├── AgentMessage.tsx         # 에이전트 안내
│   │   │   │   ├── VoiceRecordButton.tsx    # 녹음 버튼
│   │   │   │   ├── RecognitionResult.tsx    # 인식 결과
│   │   │   │   └── AttemptIndicator.tsx     # 시도 표시
│   │   │   ├── hooks/
│   │   │   │   └── usePractice.ts           # 학습 상태 관리 훅
│   │   │   └── types.ts
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── StudentDashboard.tsx
│   │   │   │   ├── AdminDashboard.tsx
│   │   │   │   ├── ProgressChart.tsx
│   │   │   │   ├── StudentTable.tsx
│   │   │   │   └── StudentDetail.tsx
│   │   │   └── hooks/
│   │   │       ├── useStudentDashboard.ts
│   │   │       └── useAdminDashboard.ts
│   │   ├── content/
│   │   │   ├── components/
│   │   │   │   ├── ContentManager.tsx
│   │   │   │   ├── LessonForm.tsx
│   │   │   │   ├── SentenceForm.tsx
│   │   │   │   └── CsvUploader.tsx
│   │   │   └── hooks/
│   │   │       └── useContentManager.ts
│   │   └── auth/
│   │       ├── components/
│   │       │   ├── LoginScreen.tsx
│   │       │   └── AuthProvider.tsx
│   │       └── hooks/
│   │           └── useAuth.ts
│   ├── services/
│   │   ├── supabase.ts                      # Supabase 클라이언트
│   │   └── speech.ts                        # TTS/STT 서비스
│   ├── stores/
│   │   ├── auth-store.ts                    # 인증 상태
│   │   ├── practice-store.ts                # 학습 상태
│   │   └── lesson-store.ts                  # 레슨/문장 데이터
│   ├── types/
│   │   └── index.ts                         # 공용 타입 정의
│   └── lib/
│       └── text-matcher.ts                  # 텍스트 유사도 매칭
├── .env.local
├── app.json
├── package.json
└── tsconfig.json
```

### 11.2 Implementation Order

1. [ ] **프로젝트 초기화**: Expo 프로젝트 생성, 패키지 설치
2. [ ] **인프라 설정**: Supabase 프로젝트 생성, DB 스키마, Storage, Google OAuth
3. [ ] **타입 정의**: `src/types/index.ts` — 모든 엔티티 타입
4. [ ] **서비스 레이어**: `src/services/supabase.ts`, `src/services/speech.ts`
5. [ ] **인증 모듈**: AuthProvider, LoginScreen, useAuth, auth-store
6. [ ] **학습 핵심 모듈**: PracticeScreen + 하위 컴포넌트, usePractice, text-matcher
7. [ ] **학생 대시보드**: StudentDashboard, ProgressChart, useStudentDashboard
8. [ ] **관리자 대시보드**: AdminDashboard, StudentTable, StudentDetail, useAdminDashboard
9. [ ] **콘텐츠 관리**: ContentManager, LessonForm, SentenceForm, CsvUploader
10. [ ] **라우팅 통합**: app/ 디렉토리 레이아웃 및 페이지 연결

### 11.3 Session Guide

#### Module Map

| Module | Scope Key | Description | Estimated Files |
|--------|-----------|-------------|:---------------:|
| 프로젝트 초기화 + 타입 + 서비스 | `module-1` | Expo 초기화, Supabase 설정, 타입/서비스 정의 | 8 |
| 인증 + 라우팅 | `module-2` | Google OAuth, AuthProvider, 라우팅 구조 | 8 |
| 학습 핵심 (Practice) | `module-3` | PracticeScreen, TTS/STT, 텍스트 매칭, 가이드/독립 모드 | 10 |
| 대시보드 (학생+관리자) | `module-4` | StudentDashboard, AdminDashboard, 차트, 테이블 | 8 |
| 콘텐츠 관리 | `module-5` | LessonForm, SentenceForm, CsvUploader, 이미지 업로드 | 6 |

#### Recommended Session Plan

| Session | Phase | Scope | Description |
|---------|-------|-------|-------------|
| Session 1 | Do | `--scope module-1,module-2` | 프로젝트 세팅 + 인증 + 라우팅 |
| Session 2 | Do | `--scope module-3` | 핵심 학습 기능 구현 |
| Session 3 | Do | `--scope module-4,module-5` | 대시보드 + 콘텐츠 관리 |
| Session 4 | Check + Report | 전체 | Gap 분석 + 완료 보고서 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-08 | Initial draft (Option C: Pragmatic) | sijeg |
