# Creator AI - 프로젝트 실행 계획

**작성일**: 2025-12-29
**PM Orchestrator 자동 생성**

---

## 1️⃣ 프로젝트 개요

**프로젝트명**: Creator AI

**서비스 유형**: 웹 + 모바일 앱

**한 줄 정의**: 내 글 스타일과 벤치마킹 대상의 스타일을 학습해서, 여러 SNS 플랫폼 특성에 맞는 글을 AI가 자동 생성해주는 크리에이터 글쓰기 도구

**프로젝트 규모**:
- 주요 기능 수: 9개
- API 엔드포인트: 15개 이상
- DB 테이블 수: 8개
- 지원 SNS 플랫폼: 7개 (인스타그램, 트위터, 블로그, 링크드인, 브런치, 미디엄, 레딧)

---

## 2️⃣ 기술 스택

### Frontend
- **Framework**: Next.js 15 (App Router)
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod

### Backend
- **BaaS**: Supabase (PostgreSQL + Auth + Storage)
- **API Architecture**: REST API (Next.js API Routes)
- **AI Framework**: LangChain
- **AI Model**: OpenAI GPT-4
- **Vector Store**: pgvector (Supabase 확장)

### Database
- **DBMS**: PostgreSQL (via Supabase)
- **ORM**: Prisma
- **Vector Extension**: pgvector

### Infrastructure
- **Hosting**: Vercel
- **CDN**: Vercel Edge Network
- **Monitoring**: Sentry + Vercel Analytics
- **CI/CD**: Vercel 자동 배포

---

## 3️⃣ 프로젝트 커스텀 에이전트

**위치**: `.claude/agents/*.md`

**에이전트 목록** (프로젝트별 커스터마이징):
- **Scaffolding Engineer**: 프로젝트 초기 구조 생성, 의존성 설치
- **Database Architect**: DB 스키마 설계, Prisma/마이그레이션
- **Backend Developer**: API 엔드포인트, 비즈니스 로직, 인증
- **Frontend Developer**: UI 컴포넌트, 페이지, 상태 관리
- **AI Engineer**: LangChain, OpenAI 연동, 벡터 검색
- **Integration Engineer**: SNS API 연동 (OAuth, 포스팅)
- **DevOps Engineer**: CI/CD, 인프라, Vercel 배포
- **QA Engineer**: 테스트 작성, E2E, 품질 검증

**참고**: 에이전트 템플릿 폴더가 없어 기본 에이전트 사용

---

## 4️⃣ Epic 분류

| Epic ID | Epic 이름 | 비중 | 티켓 수 | 포함 기능 |
|---------|-----------|------|---------|----------|
| EPIC-001 | 인증 및 사용자 관리 | 10% | 3개 | 회원가입, 로그인, 기본 프로필 |
| EPIC-002 | 프로필 관리 시스템 | 15% | 4개 | 여러 프로필 생성, 뇌/손 레퍼런스 세트 |
| EPIC-003 | 뇌/손 레퍼런스 시스템 | 20% | 5개 | 레퍼런스 등록, 벡터 임베딩, 스타일 학습 |
| EPIC-004 | AI 글 생성 엔진 | 25% | 4개 | 글감 입력, AI 생성, 다국어, 다중 플랫폼 |
| EPIC-005 | 웹/앱 에디터 | 15% | 3개 | 생성 글 확인/수정, 플랫폼별 미리보기 |
| EPIC-006 | SNS 계정 연동 및 포스팅 | 15% | 5개 | OAuth 연동, 자동 포스팅 |
| **합계** | | **100%** | **24개** | |

---

## 5️⃣ 전체 티켓 목록

**티켓 파일 위치**: `anyon-docs/dev-plan/epics/`

### EPIC-001: 인증 및 사용자 관리
- **EPIC-001-인증-및-사용자-관리.md**
  - TICKET-001: Next.js + Supabase 프로젝트 스캐폴딩
  - TICKET-002: Supabase Authentication 설정
  - TICKET-003: 로그인/회원가입 UI 구현

### EPIC-002: 프로필 관리 시스템
- **EPIC-002-프로필-관리-시스템.md**
  - TICKET-004: Database Schema 생성 (Prisma)
  - TICKET-005: 프로필 목록 조회 API
  - TICKET-006: 프로필 생성 API
  - TICKET-007: 프로필 목록 UI 구현

### EPIC-003: 뇌/손 레퍼런스 시스템
- **EPIC-003-뇌손-레퍼런스-시스템.md**
  - TICKET-008: OpenAI 임베딩 서비스 구현
  - TICKET-009: 뇌 레퍼런스 등록 API
  - TICKET-010: 손 레퍼런스 등록 API
  - TICKET-011: 레퍼런스 등록 UI 구현
  - TICKET-012: pgvector 유사도 검색 구현

### EPIC-004: AI 글 생성 엔진
- **EPIC-004-AI-글-생성-엔진.md**
  - TICKET-013: LangChain 프롬프트 템플릿 구현
  - TICKET-014: AI 글 생성 API
  - TICKET-015: 재생성 API
  - TICKET-016: 글쓰기 화면 UI 구현

### EPIC-005: 웹/앱 에디터
- **EPIC-005-웹앱-에디터.md**
  - TICKET-017: 생성 결과 표시 UI
  - TICKET-018: 플랫폼별 에디터 구현
  - TICKET-019: 승인 프로세스 UI

### EPIC-006: SNS 계정 연동 및 포스팅
- **EPIC-006-SNS-계정-연동-및-포스팅.md**
  - TICKET-020: Instagram Graph API 연동
  - TICKET-021: Twitter API v2 연동
  - TICKET-022: SNS 계정 연동 UI
  - TICKET-023: 포스팅 완료 처리
  - TICKET-024: Vercel 배포 및 CI/CD 설정

---

## 6️⃣ Wave별 실행 계획

### Wave 1 (2개 티켓) - 기반 작업
**목표**: 프로젝트 초기 구조 생성 및 데이터베이스 스키마 구축

**티켓**:
- TICKET-001: Next.js + Supabase 프로젝트 스캐폴딩 [Scaffolding Engineer]
- TICKET-004: Database Schema 생성 (Prisma) [Database Architect]

**병렬 실행**:
- Group A: TICKET-001 (독립 실행)
- Group B: TICKET-004 (TICKET-001 완료 후 실행)

**예상 소요 시간**: 4-6시간

**주요 산출물**:
- Next.js 프로젝트 구조
- Prisma Schema (`prisma/schema.prisma`)
- Supabase 클라이언트 설정
- 환경 변수 템플릿

---

### Wave 2 (4개 티켓) - 인증 및 기본 API
**목표**: 사용자 인증 및 프로필 기본 CRUD API 구현

**티켓**:
- TICKET-002: Supabase Authentication 설정 [Backend Developer]
- TICKET-003: 로그인/회원가입 UI 구현 [Frontend Developer]
- TICKET-005: 프로필 목록 조회 API [Backend Developer]
- TICKET-006: 프로필 생성 API [Backend Developer]

**병렬 실행**:
- Group A (Backend): TICKET-002 → TICKET-005, TICKET-006 (순차)
- Group B (Frontend): TICKET-003 (TICKET-002 완료 후 병렬 시작)

**예상 소요 시간**: 8-12시간

**주요 산출물**:
- Auth API Routes (`/api/auth/*`)
- 로그인/회원가입 화면
- Profile API Routes (`/api/profiles`)

---

### Wave 3 (4개 티켓) - 프로필 및 레퍼런스
**목표**: 프로필 UI 및 레퍼런스 등록 기능 구현

**티켓**:
- TICKET-007: 프로필 목록 UI 구현 [Frontend Developer]
- TICKET-008: OpenAI 임베딩 서비스 구현 [AI Engineer]
- TICKET-009: 뇌 레퍼런스 등록 API [Backend Developer]
- TICKET-010: 손 레퍼런스 등록 API [Backend Developer]

**병렬 실행**:
- Group A (Frontend): TICKET-007 (독립 실행)
- Group B (AI): TICKET-008 → TICKET-009, TICKET-010 (순차)

**예상 소요 시간**: 8-12시간

**주요 산출물**:
- 프로필 목록 화면
- OpenAI 임베딩 서비스
- Reference API Routes (`/api/references/*`)

---

### Wave 4 (4개 티켓) - AI 엔진
**목표**: AI 글 생성 핵심 엔진 구현

**티켓**:
- TICKET-011: 레퍼런스 등록 UI 구현 [Frontend Developer]
- TICKET-012: pgvector 유사도 검색 구현 [AI Engineer]
- TICKET-013: LangChain 프롬프트 템플릿 구현 [AI Engineer]
- TICKET-014: AI 글 생성 API [Backend Developer + AI Engineer]

**병렬 실행**:
- Group A (Frontend): TICKET-011 (독립 실행)
- Group B (AI): TICKET-012, TICKET-013 → TICKET-014 (순차)

**예상 소요 시간**: 10-15시간

**주요 산출물**:
- 레퍼런스 등록 화면
- 벡터 유사도 검색 API
- LangChain 프롬프트 엔진
- AI 생성 API (`/api/generate`)

---

### Wave 5 (5개 티켓) - 에디터 및 SNS 연동
**목표**: 글쓰기 화면 및 SNS API 연동

**티켓**:
- TICKET-015: 재생성 API [Backend Developer]
- TICKET-016: 글쓰기 화면 UI 구현 [Frontend Developer]
- TICKET-017: 생성 결과 표시 UI [Frontend Developer]
- TICKET-020: Instagram Graph API 연동 [Integration Engineer]
- TICKET-021: Twitter API v2 연동 [Integration Engineer]

**병렬 실행**:
- Group A (Frontend): TICKET-015 → TICKET-016, TICKET-017 (순차)
- Group B (Integration): TICKET-020, TICKET-021 (병렬, 독립 실행)

**예상 소요 시간**: 12-18시간

**주요 산출물**:
- 글쓰기 화면
- 생성 결과 화면
- SNS API 연동 (`/api/sns/*`)

---

### Wave 6 (5개 티켓) - 통합 및 배포
**목표**: 최종 통합 및 프로덕션 배포

**티켓**:
- TICKET-018: 플랫폼별 에디터 구현 [Frontend Developer]
- TICKET-019: 승인 프로세스 UI [Frontend Developer]
- TICKET-022: SNS 계정 연동 UI [Frontend Developer]
- TICKET-023: 포스팅 완료 처리 [Backend Developer]
- TICKET-024: Vercel 배포 및 CI/CD 설정 [DevOps Engineer]

**병렬 실행**:
- Group A (Frontend): TICKET-018, TICKET-019, TICKET-022 (병렬)
- Group B (Backend): TICKET-023 (독립 실행)
- Group C (DevOps): TICKET-024 (모든 티켓 완료 후 실행)

**예상 소요 시간**: 10-15시간

**주요 산출물**:
- 플랫폼별 에디터
- 승인 프로세스 화면
- SNS 계정 연동 화면
- Vercel 배포 설정

---

## 7️⃣ API 명세서

**위치**: `anyon-docs/dev-plan/api-spec.md`

### 기본 정보
- **Base URL**: `https://creator-ai.vercel.app/api` (프로덕션)
- **Base URL**: `http://localhost:3000/api` (개발)
- **인증**: Bearer Token (JWT, Supabase Auth)
- **응답 형식**: `{ success: boolean, data?: T, error?: string }`

### 인증 API
| Method | Endpoint | 설명 | 티켓 |
|--------|----------|------|------|
| POST | `/api/auth/signup` | 회원가입 | TICKET-002 |
| POST | `/api/auth/login` | 로그인 | TICKET-002 |
| POST | `/api/auth/logout` | 로그아웃 | TICKET-002 |

### 프로필 API
| Method | Endpoint | 설명 | 티켓 |
|--------|----------|------|------|
| GET | `/api/profiles` | 프로필 목록 조회 | TICKET-005 |
| POST | `/api/profiles` | 프로필 생성 | TICKET-006 |
| GET | `/api/profiles/:id` | 프로필 상세 조회 | TICKET-005 |
| PUT | `/api/profiles/:id` | 프로필 수정 | TICKET-006 |
| DELETE | `/api/profiles/:id` | 프로필 삭제 | TICKET-006 |

### 레퍼런스 API
| Method | Endpoint | 설명 | 티켓 |
|--------|----------|------|------|
| GET | `/api/profiles/:id/references` | 레퍼런스 목록 조회 | TICKET-009 |
| POST | `/api/references/brain` | 뇌 레퍼런스 등록 | TICKET-009 |
| POST | `/api/references/hand` | 손 레퍼런스 등록 | TICKET-010 |
| POST | `/api/references/search` | 유사도 검색 | TICKET-012 |
| DELETE | `/api/references/:id` | 레퍼런스 삭제 | TICKET-009 |

### AI 생성 API
| Method | Endpoint | 설명 | 티켓 |
|--------|----------|------|------|
| POST | `/api/generate` | AI 글 생성 | TICKET-014 |
| POST | `/api/regenerate` | 재생성 | TICKET-015 |

### SNS 연동 API
| Method | Endpoint | 설명 | 티켓 |
|--------|----------|------|------|
| GET | `/api/sns/accounts` | 연동 계정 목록 | TICKET-020 |
| POST | `/api/sns/connect` | SNS 계정 연동 | TICKET-020 |
| POST | `/api/sns/instagram/post` | 인스타그램 포스팅 | TICKET-020 |
| POST | `/api/sns/twitter/post` | 트위터 포스팅 | TICKET-021 |
| POST | `/api/sns/post-complete` | 포스팅 완료 처리 | TICKET-023 |

---

## 8️⃣ 에이전트 할당

| 에이전트 | 담당 티켓 수 | Wave별 분포 |
|---------|-------------|------------|
| Scaffolding Engineer | 1개 | W1(1) |
| Database Architect | 1개 | W1(1) |
| Backend Developer | 8개 | W2(3), W3(2), W4(1), W5(1), W6(1) |
| Frontend Developer | 8개 | W2(1), W3(1), W4(1), W5(2), W6(3) |
| AI Engineer | 4개 | W3(1), W4(3) |
| Integration Engineer | 2개 | W5(2) |
| DevOps Engineer | 1개 | W6(1) |

**병렬 실행 최적화**:
- Wave 2: Backend + Frontend 병렬 (파일 독립성)
- Wave 3: Frontend + AI 병렬
- Wave 4: Frontend + AI 병렬
- Wave 5: Frontend + Integration 병렬
- Wave 6: Frontend + Backend + DevOps 병렬

**예상 효과**: 순차 실행 대비 약 40-50% 시간 단축

---

## 9️⃣ pm-executor 실행 순서

**자동 실행 모드**: 사용자 승인 없이 Wave 단위로 자동 진행

```bash
# Step 1: execution-plan.md 로드
pm-executor load-plan anyon-docs/dev-plan/execution-plan.md

# Step 2: Wave 1 시작
pm-executor execute-wave 1
# → TICKET-001, TICKET-004 병렬 실행

# Step 3: Wave 1 완료 대기
pm-executor wait-wave 1

# Step 4: Wave 2 시작
pm-executor execute-wave 2
# → TICKET-002, TICKET-003, TICKET-005, TICKET-006 병렬 실행

# Step 5-10: Wave 3-6 반복
# ...

# Step 11: 최종 통합 테스트
pm-executor test-integration

# Step 12: 배포
pm-executor deploy-production
```

---

## 🔟 위험 요소 및 대응 방안

### 1. Supabase 무료 Tier 제한
**위험**: 50,000 MAU 초과 시 비용 발생
**대응**: 사용자 수 모니터링, 필요 시 Pro Tier 전환 (월 $25)

### 2. OpenAI API 비용
**위험**: 사용량 증가 시 예산 초과
**대응**: GPT-4-turbo 사용 (50% 저렴), 프롬프트 최적화

### 3. Twitter API Basic Tier 비용
**위험**: 월 $100 고정 비용
**대응**: MVP 단계에서는 수동 복사 버튼만 제공, 성장기에 연동

### 4. pgvector 성능
**위험**: 벡터 검색 속도 저하
**대응**: 인덱스 최적화, 레퍼런스 개수 제한 (프로필당 최대 100개)

### 5. 개발 일정 지연
**위험**: 예상보다 개발 시간 초과
**대응**: MVP 기능 우선 개발, 향후 추가 기능은 v2로 연기

---

## 1️⃣1️⃣ 성공 기준

### 기술적 성공 기준
- [ ] 모든 24개 티켓 완료
- [ ] API 응답 속도 < 500ms (P95)
- [ ] AI 생성 속도 < 10초
- [ ] 프론트엔드 로딩 속도 < 1초 (FCP)
- [ ] 테스트 커버리지 > 70%

### 비즈니스 성공 기준
- [ ] 사용자 10명 이상 온보딩 (베타 테스트)
- [ ] AI 생성 정확도 > 80% (사용자 만족도)
- [ ] 인스타그램/트위터 포스팅 성공률 > 95%

---

**문서 생성 완료**
**다음 단계**: pm-executor 워크플로우 실행
