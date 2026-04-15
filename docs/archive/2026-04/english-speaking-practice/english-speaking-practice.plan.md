# English Speaking Practice App Planning Document

> **Summary**: AI 에이전트 기반 영어 말하기 연습 모바일 앱 (이미지+문장 학습, 음성인식 평가, 진도 관리)
>
> **Project**: OpicAgent
> **Version**: 0.1.0
> **Author**: sijeg
> **Date**: 2026-04-08
> **Status**: Draft

---

## Executive Summary

| Perspective | Content |
|-------------|---------|
| **Problem** | 영어 말하기 연습 시 즉각적인 피드백과 체계적 반복 학습이 어렵고, 학습 진도를 추적하기 힘듦 |
| **Solution** | AI 에이전트가 이미지 기반 영어 문장을 TTS로 읽어주고, STT로 학생 발화를 인식하여 실시간 평가하는 모바일 앱 |
| **Function/UX Effect** | 가이드 모드(5회) → 독립 모드(5회) 단계적 학습 흐름으로 자연스러운 반복 학습. 관리자/학생 대시보드로 진도 시각화 |
| **Core Value** | 언제 어디서나 AI 튜터와 함께 영어 말하기를 체계적으로 연습하고 성장을 추적할 수 있는 개인화 학습 경험 |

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

### 1.1 Purpose

영어 말하기 연습을 AI 에이전트가 도와주는 모바일 앱을 개발한다. 이미지와 영어 문장을 보여주며, 에이전트가 문장을 읽어주고 학생이 따라하면 음성을 인식하여 정확도를 평가한다. 가이드 모드(5회)와 독립 모드(5회)를 통해 체계적 반복 학습을 지원하고, 학습 데이터를 기록하여 관리자와 학생이 각각 확인할 수 있는 대시보드를 제공한다.

### 1.2 Background

- 영어 말하기 학습에서 반복 연습과 즉각적 피드백이 핵심이지만, 기존 학습 환경에서는 이를 제공하기 어려움
- 학생 개인별 학습 진도와 성취도를 체계적으로 관리할 필요성 존재
- 모바일 앱으로 언제 어디서나 접근 가능한 학습 도구 필요

### 1.3 Related Documents

- Design Document: `docs/02-design/features/english-speaking-practice.design.md` (to be created)

---

## 2. Scope

### 2.1 In Scope

- [ ] 이미지 + 영어 문장 표시 화면
- [ ] TTS(Text-to-Speech)로 에이전트가 문장 읽어주기
- [ ] STT(Speech-to-Text)로 학생 발화 인식 및 텍스트 매칭 평가
- [ ] 가이드 모드: 에이전트가 문장 읽기 → 학생 따라하기 → 평가 → 맞으면 통과/틀리면 재시도 (5회)
- [ ] 독립 모드: 학생 혼자 5번 연습 → 완료 시 다음 문장 이동
- [ ] 구글 소셜 로그인 (학생/관리자 역할 구분)
- [ ] 학생별 연습 데이터 기록 (연습 횟수, 정답률, 진도)
- [ ] 관리자 대시보드 (전체 학생 데이터 조회)
- [ ] 학생 개인 페이지 (진도, 평가 결과 확인)
- [ ] 콘텐츠 관리: 관리자 UI에서 이미지+문장 등록 + CSV 대량 업로드

### 2.2 Out of Scope

- AI 기반 발음 점수화 (Phase 3에서 고려)
- 실시간 화상/음성 대화 기능
- 결제/구독 시스템
- 오프라인 모드
- 다국어(영어 외) 지원

---

## 3. Requirements

### 3.1 Functional Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | 이미지와 영어 문장을 함께 표시하는 학습 화면 | High | Pending |
| FR-02 | TTS로 에이전트가 영어 문장을 소리내어 읽어줌 | High | Pending |
| FR-03 | STT로 학생의 음성을 텍스트로 변환 | High | Pending |
| FR-04 | 변환된 텍스트와 원문을 비교하여 맞음/틀림 판정 | High | Pending |
| FR-05 | 가이드 모드: 에이전트 안내 → 따라하기 → 평가 반복 (5회) | High | Pending |
| FR-06 | 독립 모드: 학생 혼자 5번 연습 후 다음 문장 이동 | High | Pending |
| FR-07 | 구글 소셜 로그인 (학생/관리자 역할) | High | Pending |
| FR-08 | 학생별 연습 데이터 자동 기록 (연습 횟수, 정답률, 문장별 진도) | High | Pending |
| FR-09 | 관리자 대시보드: 전체 학생 목록, 연습 횟수, 진도율 조회 | High | Pending |
| FR-10 | 학생 개인 페이지: 자신의 진도, 문장별 평가 결과, 연습 통계 | High | Pending |
| FR-11 | 관리자 콘텐츠 등록: 이미지 업로드 + 문장 입력 UI | Medium | Pending |
| FR-12 | CSV 대량 업로드로 콘텐츠 일괄 등록 | Medium | Pending |
| FR-13 | 학습 문장 순서 관리 (레슨/유닛 구조) | Medium | Pending |
| FR-14 | 에이전트 음성 안내 메시지 ("따라해보세요", "잘했어요", "다시 해보세요" 등) | Medium | Pending |

### 3.2 Non-Functional Requirements

| Category | Criteria | Measurement Method |
|----------|----------|-------------------|
| Performance | TTS 재생 시작 < 1초, STT 결과 반환 < 2초 | 실기기 테스트 |
| Compatibility | iOS 14+, Android 10+ 지원 | 디바이스 테스트 |
| Security | 구글 OAuth 2.0 기반 인증, 개인정보 암호화 | 보안 점검 |
| UX | 학습 흐름 3탭 이내 진입 가능 | 사용자 테스트 |
| Scalability | 동시 100명 학생 학습 데이터 처리 | 부하 테스트 |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] 가이드 모드(5회) → 독립 모드(5회) 학습 흐름이 완전히 동작
- [ ] TTS로 문장 읽어주기 정상 동작 (iOS/Android)
- [ ] STT로 음성 인식 후 텍스트 매칭 평가 동작 (정확도 80%+)
- [ ] 구글 로그인으로 학생/관리자 구분 가능
- [ ] 학습 데이터 자동 기록 및 조회 가능
- [ ] 관리자 대시보드에서 전체 학생 진도 확인 가능
- [ ] 학생 개인 페이지에서 자신의 학습 이력 확인 가능
- [ ] 관리자가 이미지+문장 콘텐츠 등록 가능 (UI + CSV)

### 4.2 Quality Criteria

- [ ] iOS/Android 실기기 정상 동작
- [ ] 앱 크래시율 < 1%
- [ ] 주요 화면 로딩 < 2초
- [ ] 코드 린트 에러 없음

---

## 5. Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| 모바일 STT 정확도 불안정 | High | Medium | Web Speech API 대신 React Native Voice 라이브러리 사용, 텍스트 매칭 시 유사도 허용 범위 설정 (90%+ 일치 시 통과) |
| TTS 음질/속도 부자연스러움 | Medium | Low | 네이티브 TTS 엔진 활용 (iOS: AVSpeechSynthesizer, Android: TextToSpeech), 속도 조절 옵션 제공 |
| 구글 로그인 설정 복잡성 | Medium | Medium | Expo AuthSession 또는 Firebase Auth 활용으로 간소화 |
| 이미지 로딩 느림 | Medium | Low | 이미지 CDN 활용, 캐싱 전략 적용, 적절한 해상도로 리사이즈 |
| 학습 데이터 대량 축적 시 성능 저하 | Medium | Low | 페이지네이션 적용, 필요시 데이터 요약/아카이빙 |

---

## 6. Impact Analysis

> 새 프로젝트이므로 기존 리소스에 대한 영향 없음.

### 6.1 Changed Resources

| Resource | Type | Change Description |
|----------|------|--------------------|
| N/A (신규 프로젝트) | - | - |

### 6.2 Current Consumers

| Resource | Operation | Code Path | Impact |
|----------|-----------|-----------|--------|
| N/A | - | - | - |

### 6.3 Verification

- [x] 신규 프로젝트 — 기존 소비자 없음

---

## 7. Architecture Considerations

### 7.1 Project Level Selection

| Level | Characteristics | Recommended For | Selected |
|-------|-----------------|-----------------|:--------:|
| **Starter** | Simple structure | Static sites, portfolios | ☐ |
| **Dynamic** | Feature-based modules, BaaS integration | Web apps with backend, SaaS MVPs | ☑ |
| **Enterprise** | Strict layer separation, DI, microservices | High-traffic systems | ☐ |

> **Dynamic** 선택 이유: 사용자 인증, DB 연동, 역할 기반 접근 제어가 필요한 풀스택 모바일 앱

### 7.2 Key Architectural Decisions

| Decision | Options | Selected | Rationale |
|----------|---------|----------|-----------|
| Framework | React Native / Flutter / Expo | **React Native (Expo)** | JS 생태계 활용, 빠른 프로토타이핑, TTS/STT 라이브러리 풍부 |
| Navigation | React Navigation / Expo Router | **Expo Router** | 파일 기반 라우팅, Expo 통합 |
| State Management | Context / Zustand / Redux | **Zustand** | 경량, 보일러플레이트 적음, 학습 상태 관리에 적합 |
| Backend/DB | Firebase / Supabase / bkend.ai | **Supabase** | PostgreSQL 기반, 실시간 구독, Auth 내장, 무료 티어 |
| Auth | Firebase Auth / Supabase Auth | **Supabase Auth (Google OAuth)** | 백엔드와 통합, 구글 소셜 로그인 지원 |
| TTS | expo-speech / react-native-tts | **expo-speech** | Expo 네이티브 통합, iOS/Android 지원 |
| STT | @react-native-voice/voice / expo-speech-recognition | **@react-native-voice/voice** | 성숙한 라이브러리, 실시간 음성 인식 |
| Styling | NativeWind / StyleSheet / Tamagui | **NativeWind (Tailwind)** | 웹 개발자 친숙, 빠른 스타일링 |
| Image Storage | Supabase Storage / Cloudinary | **Supabase Storage** | DB와 통합, 간편한 업로드/CDN |

### 7.3 Clean Architecture Approach

```
Selected Level: Dynamic

Folder Structure Preview:
┌─────────────────────────────────────────────────────┐
│ app/                    # Expo Router pages          │
│   (auth)/               # 인증 필요 화면 그룹         │
│     (student)/          # 학생 화면                   │
│       practice/         # 학습 화면                   │
│       dashboard/        # 학생 개인 페이지             │
│     (admin)/            # 관리자 화면                  │
│       dashboard/        # 관리자 대시보드              │
│       content/          # 콘텐츠 관리                  │
│   login.tsx             # 로그인 화면                  │
│ src/                                                 │
│   components/           # 공통 UI 컴포넌트             │
│   features/                                          │
│     practice/           # 학습 기능 (가이드/독립 모드)  │
│     dashboard/          # 대시보드 기능                │
│     content/            # 콘텐츠 관리 기능             │
│     auth/               # 인증 기능                   │
│   services/             # API/외부 서비스 연동          │
│     supabase.ts         # Supabase 클라이언트          │
│     speech.ts           # TTS/STT 서비스               │
│   stores/               # Zustand 상태 관리            │
│   types/                # TypeScript 타입 정의         │
│   lib/                  # 유틸리티                     │
└─────────────────────────────────────────────────────┘
```

---

## 8. Convention Prerequisites

### 8.1 Existing Project Conventions

- [ ] `CLAUDE.md` has coding conventions section
- [ ] ESLint configuration
- [ ] Prettier configuration
- [ ] TypeScript configuration (`tsconfig.json`)

> 신규 프로젝트 — Expo 초기화 시 기본 설정 생성 예정

### 8.2 Conventions to Define/Verify

| Category | Current State | To Define | Priority |
|----------|---------------|-----------|:--------:|
| **Naming** | missing | 컴포넌트: PascalCase, 함수: camelCase, 파일: kebab-case | High |
| **Folder structure** | missing | Feature-based 구조 (위 7.3 참고) | High |
| **Import order** | missing | react → expo → 3rd-party → @/ 내부 모듈 | Medium |
| **Environment variables** | missing | `.env.local` 사용 | Medium |
| **Error handling** | missing | try-catch + 사용자 친화적 에러 메시지 | Medium |

### 8.3 Environment Variables Needed

| Variable | Purpose | Scope | To Be Created |
|----------|---------|-------|:-------------:|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | Client | ☐ |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase 공개 키 | Client | ☐ |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | 구글 OAuth 클라이언트 ID | Client | ☐ |

### 8.4 Pipeline Integration

| Phase | Status | Document Location | Command |
|-------|:------:|-------------------|---------|
| Phase 1 (Schema) | ☐ | `docs/01-plan/schema.md` | `/phase-1-schema` |
| Phase 2 (Convention) | ☐ | `docs/01-plan/conventions.md` | `/phase-2-convention` |

---

## 9. Data Model (Preview)

> 상세 스키마는 Design 단계에서 정의. Plan 단계에서의 개요.

### 9.1 Core Entities

```
[users]                    # Supabase Auth 연동
  id, email, name, role(student|admin), avatar_url, created_at

[lessons]                  # 레슨 (단원)
  id, title, description, order, created_by, created_at

[sentences]                # 학습 문장
  id, lesson_id(FK), text, image_url, order, created_at

[practice_records]         # 연습 기록
  id, user_id(FK), sentence_id(FK), mode(guided|independent),
  attempt_number, recognized_text, is_correct, created_at

[student_progress]         # 학생 진도 (문장별)
  id, user_id(FK), sentence_id(FK), guided_completed(bool),
  independent_completed(bool), total_attempts, correct_count, updated_at
```

### 9.2 Entity Relationships

```
users 1──N practice_records
users 1──N student_progress
lessons 1──N sentences
sentences 1──N practice_records
sentences 1──N student_progress
```

---

## 10. Screen Flow (Preview)

```
[로그인] → Google OAuth
    │
    ├─ (학생 역할) ──→ [학생 홈] → [레슨 목록] → [학습 화면]
    │                      │                        ├─ 가이드 모드 (5회)
    │                      │                        └─ 독립 모드 (5회)
    │                      └─ [내 학습 현황] → 진도/평가 확인
    │
    └─ (관리자 역할) ──→ [관리자 대시보드]
                            ├─ [학생 관리] → 학생별 진도/통계
                            └─ [콘텐츠 관리] → 레슨/문장 등록 (UI + CSV)
```

---

## 11. Next Steps

1. [ ] Design 문서 작성 (`/pdca design english-speaking-practice`)
2. [ ] Supabase 프로젝트 생성 및 테이블 설정
3. [ ] Expo 프로젝트 초기화
4. [ ] 구글 OAuth 설정
5. [ ] 구현 시작

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-08 | Initial draft | sijeg |
