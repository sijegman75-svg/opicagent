# English Speaking Practice — Gap Analysis Report

> **Feature**: english-speaking-practice
> **Date**: 2026-04-08
> **Phase**: Check (PDCA)
> **Scope**: Module 1-2 implemented, Module 3-5 partially inline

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

## 1. Strategic Alignment Check

### PRD → Plan → Design → Implementation Decision Chain

| Source | Decision | Followed? | Notes |
|--------|----------|:---------:|-------|
| [PRD] | AI 에이전트 기반 영어 말하기 연습 앱 | ✅ | 핵심 학습 흐름 구현됨 |
| [Plan] | Option C Pragmatic 아키텍처 | ⚠️ Partial | Feature 폴더 구조 정의됨, 컴포넌트 분리는 미완 |
| [Design] | Feature-based 모듈화 (practice/dashboard/content/auth) | ⚠️ Partial | auth만 분리, 나머지는 app/ 라우트에 인라인 |
| [Design] | Supabase BaaS (Auth + DB + Storage) | ✅ | 스키마, RLS, Storage 모두 구현 |
| [Design] | Zustand 상태 관리 | ✅ | auth-store, practice-store, lesson-store 존재 |

---

## 2. Plan Success Criteria Evaluation

| # | Criteria | Status | Evidence |
|---|----------|:------:|----------|
| SC-1 | 가이드 모드(5회) → 독립 모드(5회) 학습 흐름 동작 | ✅ Met | `app/(auth)/(student)/practice/[sentenceId].tsx:83-125` |
| SC-2 | TTS로 문장 읽어주기 정상 동작 | ✅ Met | `src/services/speech.ts` + practice screen `handleSpeak()` |
| SC-3 | STT 음성 인식 후 텍스트 매칭 평가 | ⚠️ Partial | 시뮬레이션만 구현, 실제 `@react-native-voice/voice` 미통합 |
| SC-4 | 구글 로그인으로 학생/관리자 구분 | ✅ Met | `src/features/auth/hooks/useAuth.ts` + role 기반 라우팅 |
| SC-5 | 학습 데이터 자동 기록 및 조회 | ✅ Met | `practice_records.insert()` + `student_progress.upsert()` |
| SC-6 | 관리자 대시보드에서 전체 학생 진도 확인 | ✅ Met | `app/(auth)/(admin)/index.tsx` |
| SC-7 | 학생 개인 페이지에서 학습 이력 확인 | ⚠️ Partial | 기본 통계만 표시, 차트/레슨별 진도/최근 활동 누락 |
| SC-8 | 관리자가 이미지+문장 콘텐츠 등록 (UI + CSV) | ⚠️ Partial | UI 등록 구현, CSV 업로드 미구현 |

**Success Rate: 4/8 fully met, 4/8 partial = 50% full / 100% partial**

---

## 3. Structural Match Analysis

### 3.1 App Routes (15/15 = 100%)

| Designed Route | Status | File |
|----------------|:------:|------|
| `app/_layout.tsx` | ✅ | Root layout + AuthProvider |
| `app/index.tsx` | ✅ | Role-based redirect |
| `app/login.tsx` | ✅ | Login screen |
| `app/(auth)/_layout.tsx` | ✅ | Auth guard |
| `app/(auth)/(student)/_layout.tsx` | ✅ | Student tabs |
| `app/(auth)/(student)/index.tsx` | ✅ | Lesson list |
| `app/(auth)/(student)/lessons/[id].tsx` | ✅ | Sentence list |
| `app/(auth)/(student)/practice/[sentenceId].tsx` | ✅ | Practice screen |
| `app/(auth)/(student)/dashboard.tsx` | ✅ | Student dashboard |
| `app/(auth)/(admin)/_layout.tsx` | ✅ | Admin tabs |
| `app/(auth)/(admin)/index.tsx` | ✅ | Admin dashboard |
| `app/(auth)/(admin)/students/[id].tsx` | ✅ | Student detail |
| `app/(auth)/(admin)/content/index.tsx` | ✅ | Content management |
| `app/(auth)/(admin)/content/lessons/new.tsx` | ✅ | Lesson creation |
| `app/(auth)/(admin)/content/sentences/new.tsx` | ✅ | Sentence creation |

### 3.2 Infrastructure Layer (7/7 = 100%)

| Designed File | Status |
|---------------|:------:|
| `src/types/index.ts` | ✅ |
| `src/services/supabase.ts` | ✅ |
| `src/services/speech.ts` | ✅ |
| `src/lib/text-matcher.ts` | ✅ |
| `src/stores/auth-store.ts` | ✅ |
| `src/stores/practice-store.ts` | ✅ |
| `src/stores/lesson-store.ts` | ✅ |

### 3.3 Feature Components (3/24 = 12.5%)

| Designed Component File | Status | Notes |
|------------------------|:------:|-------|
| `features/auth/components/LoginScreen.tsx` | ✅ | |
| `features/auth/components/AuthProvider.tsx` | ✅ | |
| `features/auth/hooks/useAuth.ts` | ✅ | |
| `features/practice/components/PracticeScreen.tsx` | ❌ | Inline in app route |
| `features/practice/components/ImageDisplay.tsx` | ❌ | Inline in practice route |
| `features/practice/components/SentenceDisplay.tsx` | ❌ | Inline in practice route |
| `features/practice/components/AgentMessage.tsx` | ❌ | Inline in practice route |
| `features/practice/components/VoiceRecordButton.tsx` | ❌ | Inline in practice route |
| `features/practice/components/RecognitionResult.tsx` | ❌ | Inline in practice route |
| `features/practice/components/AttemptIndicator.tsx` | ❌ | Inline in practice route |
| `features/practice/hooks/usePractice.ts` | ❌ | Logic inline in route |
| `features/practice/types.ts` | ❌ | |
| `features/dashboard/components/StudentDashboard.tsx` | ❌ | Inline in app route |
| `features/dashboard/components/AdminDashboard.tsx` | ❌ | Inline in app route |
| `features/dashboard/components/ProgressChart.tsx` | ❌ | Not implemented |
| `features/dashboard/components/StudentTable.tsx` | ❌ | Inline in admin route |
| `features/dashboard/components/StudentDetail.tsx` | ❌ | Inline in app route |
| `features/dashboard/hooks/useStudentDashboard.ts` | ❌ | Logic inline |
| `features/dashboard/hooks/useAdminDashboard.ts` | ❌ | Logic inline |
| `features/content/components/ContentManager.tsx` | ❌ | Inline in app route |
| `features/content/components/LessonForm.tsx` | ❌ | Inline in app route |
| `features/content/components/SentenceForm.tsx` | ❌ | Inline in app route |
| `features/content/components/CsvUploader.tsx` | ❌ | Not implemented |
| `features/content/hooks/useContentManager.ts` | ❌ | Logic inline |

### 3.4 Shared UI (0/1 = 0%)

| Designed | Status |
|----------|:------:|
| `src/components/ui/` (Button, Card, Input) | ❌ |

### Structural Match Rate

| Category | Match | Total | Rate |
|----------|:-----:|:-----:|:----:|
| App Routes | 15 | 15 | 100% |
| Infrastructure | 7 | 7 | 100% |
| Feature Components | 3 | 24 | 12.5% |
| Shared UI | 0 | 1 | 0% |
| **Total** | **25** | **47** | **53%** |

---

## 4. Functional Depth Analysis (Page UI Checklist)

### Login Page (4/4 = 100%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| Google 로그인 버튼 | ✅ | |
| 앱 로고/타이틀 | ✅ | |
| 로딩 스피너 | ✅ | |
| 에러 메시지 | ✅ | |

### Student Home (2/4 = 50%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 레슨 카드 목록 | ✅ | title, description 표시 |
| 레슨별 완료율 배지 | ❌ | 진도 퍼센트 없음 |
| 레슨 탭 → 문장 목록 이동 | ✅ | |
| 전체 진도 요약 (상단 바) | ❌ | |

### Sentence List (3/4 = 75%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 문장 카드 목록 | ✅ | |
| 완료 상태 배지 (✅/🔄/○) | ❌ | |
| 문장 탭 → 학습 화면 이동 | ✅ | |
| 레슨 제목 헤더 | ✅ | |

### Practice Screen (10/13 = 77%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 이미지 표시 | ✅ | |
| 영어 문장 표시 | ✅ | |
| 에이전트 안내 메시지 | ✅ | |
| 현재 모드 표시 | ✅ | |
| 시도 횟수 (N/5) | ✅ | |
| 🔊 문장 듣기 (TTS) | ✅ | |
| 🎙️ 녹음 시작/중지 | ✅ | simulated STT |
| STT 인식 결과 표시 | ✅ | simulated |
| 평가 결과 (✅/❌) | ✅ | |
| 시도 진행 표시 (●●●○○) | ✅ | |
| 진행률 (현재/전체 문장) | ❌ | |
| 다음 문장 버튼 | ❌ | Alert로만 종료 |
| 녹음 중 파형 애니메이션 | ❌ | |

### Student Dashboard (3/6 = 50%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 전체 진도율 | ✅ | |
| 레슨별 완료율 막대 그래프 | ❌ | ProgressChart 미구현 |
| 레슨별 진도 카드 | ❌ | LessonProgressCard 미구현 |
| 총 연습 횟수 | ✅ | |
| 평균 정답률 | ✅ | |
| 최근 학습 활동 (최근 5개) | ❌ | |

### Admin Dashboard (4/5 = 80%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 학생 목록 테이블 | ✅ | |
| 정렬 (이름순/진도율/활동일) | ❌ | |
| 학생 검색 | ✅ | |
| 학생 행 탭 → 상세 이동 | ✅ | |
| 전체 학생 수/평균 진도 요약 | ✅ | |

### Admin Student Detail (3/4 = 75%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 학생 프로필 (이름, 이메일, 가입일) | ✅ | |
| 레슨별 진도 막대 그래프 | ❌ | |
| 종합 통계 | ✅ | completed, attempts, accuracy |
| 문장별 연습 기록 리스트 | ✅ | progress list via FlatList-capable |

### Content Management (5/10 = 50%)

| UI Item | Status | Notes |
|---------|:------:|-------|
| 레슨/문장 관리 탭 | ❌ | 탭 분리 없음 |
| 레슨 목록 | ✅ | |
| 레슨 추가 버튼 | ✅ | |
| 레슨 생성 폼 | ✅ | |
| 레슨 편집/삭제 | ❌ | |
| 문장 목록 (레슨별) | ❌ | 레슨 선택 후 문장 목록 없음 |
| 문장 추가 버튼 | ✅ | |
| 문장 등록 폼 | ✅ | |
| CSV 업로드 | ❌ | CsvUploader 미구현 |
| CSV 업로드 결과 표시 | ❌ | |

### Functional Match Rate

| Page | Match | Total | Rate |
|------|:-----:|:-----:|:----:|
| Login | 4 | 4 | 100% |
| Student Home | 2 | 4 | 50% |
| Sentence List | 3 | 4 | 75% |
| Practice Screen | 10 | 13 | 77% |
| Student Dashboard | 3 | 6 | 50% |
| Admin Dashboard | 4 | 5 | 80% |
| Student Detail | 3 | 4 | 75% |
| Content Mgmt | 5 | 10 | 50% |
| **Total** | **34** | **50** | **68%** |

---

## 5. API Contract Analysis

### 5.1 Supabase Client Operations (9/9 = 100%)

| Operation | Status | Location |
|-----------|:------:|----------|
| `lessons.select().order('order')` | ✅ | student/index.tsx, content/index.tsx |
| `sentences.select().eq('lesson_id').order('order')` | ✅ | lessons/[id].tsx |
| `practice_records.insert()` | ✅ | practice/[sentenceId].tsx:74 |
| `student_progress.upsert()` | ✅ | practice/[sentenceId].tsx:131 |
| `student_progress + user_profiles` (admin) | ✅ | admin/index.tsx |
| `lessons.insert()` | ✅ | lessons/new.tsx |
| `sentences.insert()` | ✅ | sentences/new.tsx |
| `storage.upload()` | ✅ | sentences/new.tsx:43 |
| `user_profiles.select()` | ✅ | useAuth.ts |

### 5.2 Key Service Functions (9/10 = 90%)

| Function | Status | Notes |
|----------|:------:|-------|
| `savePracticeRecord()` | ✅ | Inline in practice route |
| `upsertProgress()` | ✅ | Inline in practice route |
| `getSentencesByLesson()` | ✅ | Inline in lessons/[id] |
| `getMyProgress()` | ✅ | Inline in dashboard |
| `getMyStats()` | ✅ | Inline in dashboard |
| `getAllStudentsProgress()` | ✅ | Inline in admin index |
| `getStudentDetail()` | ✅ | Inline in students/[id] |
| `createLesson()` | ✅ | Inline in lessons/new |
| `createSentence()` | ✅ | Inline in sentences/new |
| `bulkCreateSentences()` (CSV) | ❌ | Not implemented |

### Contract Match Rate: (18/19) = **95%**

---

## 6. Overall Match Rate

**Formula (Static Only — no runtime server)**:
```
Overall = (Structural × 0.2) + (Functional × 0.4) + (Contract × 0.4)
```

| Axis | Rate | Weight | Weighted |
|------|:----:|:------:|:--------:|
| Structural | 53% | 0.2 | 10.6% |
| Functional | 68% | 0.4 | 27.2% |
| Contract | 95% | 0.4 | 38.0% |
| **Overall** | | | **75.8%** |

---

## 7. Gap List (by Severity)

### Critical (Architecture Deviation)

| # | Gap | Severity | Confidence | Fix Effort |
|---|-----|----------|:----------:|:----------:|
| G-01 | **Feature 컴포넌트 미분리**: Design의 21개 feature 컴포넌트 중 auth 3개만 분리, 나머지 18개는 app/ 라우트에 인라인 | Critical | 95% | High |
| G-02 | **STT 실제 구현 누락**: `@react-native-voice/voice` 미통합, 시뮬레이션만 존재 | Critical | 100% | Medium |
| G-03 | **CSV 대량 업로드 미구현**: CsvUploader 컴포넌트 없음, `bulkCreateSentences()` 없음 | Critical | 100% | Medium |

### Important (Missing Functionality)

| # | Gap | Severity | Confidence | Fix Effort |
|---|-----|----------|:----------:|:----------:|
| G-04 | **ProgressChart 미구현**: 학생/관리자 대시보드 차트 없음 | Important | 100% | Medium |
| G-05 | **레슨별 완료율 배지 누락**: Student Home에서 레슨별 진도 표시 없음 | Important | 100% | Low |
| G-06 | **문장 완료 상태 배지 누락**: Sentence List에서 ✅/🔄/○ 표시 없음 | Important | 100% | Low |
| G-07 | **학생 대시보드 — 레슨별 진도 카드/최근 활동 누락** | Important | 100% | Medium |
| G-08 | **Admin 정렬 기능 누락**: 이름순/진도율/활동일 정렬 없음 | Important | 100% | Low |
| G-09 | **콘텐츠 관리 — 레슨 편집/삭제 기능 없음** | Important | 100% | Medium |
| G-10 | **콘텐츠 관리 — 레슨별 문장 목록 표시 없음** | Important | 100% | Low |

### Minor (Polish/Enhancement)

| # | Gap | Severity | Confidence | Fix Effort |
|---|-----|----------|:----------:|:----------:|
| G-11 | Practice 화면 — 진행률(현재/전체 문장 수) 미표시 | Minor | 100% | Low |
| G-12 | Practice 화면 — 다음 문장 버튼 없음 (Alert만 사용) | Minor | 100% | Low |
| G-13 | Practice 화면 — 녹음 중 파형 애니메이션 없음 | Minor | 100% | Medium |
| G-14 | Shared UI 컴포넌트 (`src/components/ui/`) 미생성 | Minor | 90% | Low |
| G-15 | 콘텐츠 관리 — 레슨/문장 탭 분리 없음 | Minor | 100% | Low |

---

## 8. Summary

| Metric | Value |
|--------|:-----:|
| Overall Match Rate | **75.8%** |
| Structural Match | 53% |
| Functional Match | 68% |
| Contract Match | 95% |
| Total Gaps | 15 |
| Critical | 3 |
| Important | 7 |
| Minor | 5 |
| Plan SC Met | 4/8 (50%) |
| Plan SC Partial | 4/8 (50%) |

**Key Finding**: 모든 app 라우트와 Supabase 연동(Contract)은 거의 완벽하게 구현됨. 주요 갭은 Design에서 정의한 Feature-based 컴포넌트 분리(G-01)가 이루어지지 않아 구조적 매칭이 낮음. 기능적으로는 CSV 업로드(G-03), 실제 STT(G-02), 차트(G-04), 상태 배지(G-05/G-06) 등이 누락.
