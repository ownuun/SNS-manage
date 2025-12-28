# Creator AI - 프로젝트 실행 계획

**작성일**: 2025-12-29
**PM Orchestrator 버전**: 1.0

---

## 1️⃣ 프로젝트 개요

### 프로젝트 정보
- **프로젝트명**: Creator AI
- **서비스 유형**: 웹 + 모바일 앱
- **목표**: AI 기반 멀티 플랫폼 크리에이터 글쓰기 도구
- **핵심 기능**: 뇌/손 레퍼런스 분리 학습, 11개 SNS 플랫폼 지원

### 규모
- **주요 기능 수**: 9개 (프로필, 레퍼런스, AI 생성, SNS 연동 등)
- **API 엔드포인트 수**: 25개
- **DB 테이블 수**: 8개
- **Epic 수**: 6개
- **총 티켓 수**: 27개

### 목표 일정
- **Wave 1-2 (기반 + 인증)**: 1-2주
- **Wave 3 (레퍼런스)**: 1주
- **Wave 4 (AI 생성)**: 2주
- **Wave 5-6 (SNS + 히스토리)**: 1주
- **총 예상 기간**: 5-6주

---

## 2️⃣ 기술 스택

### Frontend
| 기술 | 버전 | 용도 |
|-----|------|------|
| Next.js | 15.x | React 프레임워크 (App Router) |
| TypeScript | 5.x | 타입 안전성 |
| Tailwind CSS | 3.x | 스타일링 |
| shadcn/ui | latest | UI 컴포넌트 (Radix UI 기반) |
| Zustand | 4.x | 상태 관리 (2KB 경량) |
| React Hook Form | 7.x | 폼 관리 |
| Zod | latest | 스키마 검증 |
| next-intl | latest | 다국어 (한글/영어) |

### Backend
| 기술 | 버전 | 용도 |
|-----|------|------|
| Supabase | latest | BaaS (PostgreSQL, Auth, Storage) |
| Prisma | latest | ORM (타입 안전) |
| LangChain | latest | AI 프롬프트 시스템 |
| OpenAI API | GPT-4 | AI 글 생성 + 임베딩 |

### Database
| 기술 | 용도 |
|-----|------|
| PostgreSQL | 관계형 데이터베이스 (Supabase) |
| pgvector | 벡터 임베딩 저장 (유사도 검색) |

### Infrastructure
| 기술 | 용도 |
|-----|------|
| Vercel | Next.js 호스팅 (자동 배포) |
| Vercel Edge Network | CDN (전 세계 빠른 응답) |
| Sentry | 에러 추적 (무료 tier: 5,000 이벤트/월) |
| Vercel Analytics | 사용자 분석 |

### External APIs
| API | 용도 | 비용 |
|-----|------|------|
| Instagram Graph API | 자동 포스팅 | 무료 |
| Twitter API v2 | 자동 포스팅 | Basic: $100/월 |
| LinkedIn API | 자동 포스팅 | 무료 |

---

## 3️⃣ 프로젝트 커스텀 에이전트

(에이전트 템플릿이 없으므로 기본 역할 정의)

| 역할 | 담당 영역 | 주요 티켓 |
|-----|----------|----------|
| **Scaffolding Engineer** | 프로젝트 초기 설정 | TICKET-001, 002, 004 |
| **Database Architect** | DB 스키마, 마이그레이션 | TICKET-003 |
| **Backend Developer** | API, 비즈니스 로직 | TICKET-006, 008, 011, 012, 013, 017, 019, 024, 026 |
| **Frontend Developer** | UI 컴포넌트, 페이지 | TICKET-005, 007, 009, 014, 018, 020, 025, 027 |
| **AI/ML Engineer** | LangChain, OpenAI 연동 | TICKET-010, 015, 016 |
| **Integration Engineer** | SNS OAuth, 외부 API | TICKET-021, 022, 023 |

**위치**: `.claude/agents/*.md` (향후 배치)

---

## 4️⃣ Epic 분류

| Epic ID | 제목 | 비중 | 티켓 수 | 포함 기능 |
|---------|------|------|--------|----------|
| **EPIC-001** | 프로젝트 초기 설정 및 인프라 | 10% | 4개 | Next.js, Supabase, DB, CI/CD |
| **EPIC-002** | 사용자 인증 및 프로필 관리 | 20% | 4개 | 회원가입/로그인, 프로필 CRUD |
| **EPIC-003** | 뇌/손 레퍼런스 시스템 | 25% | 5개 | 레퍼런스 등록, OpenAI 임베딩, pgvector |
| **EPIC-004** | AI 글 생성 엔진 | 30% | 6개 | LangChain, 플랫폼별 생성, 다국어 |
| **EPIC-005** | SNS 연동 및 포스팅 | 10% | 5개 | Instagram/Twitter/LinkedIn OAuth, 자동 포스팅 |
| **EPIC-006** | 히스토리 및 대시보드 | 5% | 3개 | 생성 기록 조회, 통계 |
| **총합** | - | 100% | **27개** | - |

---

## 5️⃣ 전체 티켓

**위치**: `anyon-docs/dev-plan/epics/`

### 파일 목록
1. **EPIC-001-프로젝트-초기-설정.md** - 기반 인프라 (4개 티켓)
2. **EPIC-002-사용자-인증-프로필.md** - 인증 & 프로필 (4개 티켓)
3. **EPIC-003-뇌손-레퍼런스.md** - 레퍼런스 시스템 (5개 티켓)
4. **EPIC-004-AI-글생성.md** - AI 생성 엔진 (6개 티켓)
5. **EPIC-005-SNS-연동.md** - SNS 연동 (5개 티켓)
6. **EPIC-006-히스토리-대시보드.md** - 히스토리 (3개 티켓)

---

## 6️⃣ Wave별 실행 계획

### Wave 1: 기반 작업 (4개 티켓)
**목표**: 프로젝트 기본 인프라 구축

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-001 | Next.js 프로젝트 스캐폴딩 | scaffolding | Scaffolding Engineer | package.json, next.config.js, tsconfig.json |
| TICKET-002 | Supabase 프로젝트 생성 및 설정 | infra | Backend Developer | .env.local |
| TICKET-003 | Prisma 스키마 및 DB 마이그레이션 | database | Database Architect | prisma/schema.prisma, migrations/ |
| TICKET-004 | Vercel 배포 및 CI/CD 설정 | cicd | Backend Developer | vercel.json |

**병렬 실행 가능**:
- TICKET-001, 002, 004는 독립적으로 시작 가능
- TICKET-003은 TICKET-002 완료 후 실행

**완료 기준**:
- ✅ Next.js 개발 서버 실행 성공 (`npm run dev`)
- ✅ Supabase 연결 확인
- ✅ 8개 테이블 생성 완료
- ✅ Vercel 배포 성공

---

### Wave 2: 사용자 인증 및 프로필 (4개 티켓)
**목표**: 회원가입/로그인, 프로필 관리 기능

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-005 | 회원가입/로그인 UI | ui | Frontend Developer | src/app/(auth)/login/page.tsx, signup/page.tsx |
| TICKET-006 | Supabase Auth 연동 API | api | Backend Developer | src/app/api/auth/{signup,login}/route.ts |
| TICKET-007 | 프로필 목록 및 생성 UI | ui | Frontend Developer | src/app/(dashboard)/profiles/page.tsx |
| TICKET-008 | 프로필 CRUD API | api | Backend Developer | src/app/api/profiles/route.ts |

**병렬 실행 전략**:
- Group A (인증): TICKET-005, 006 (병렬 가능)
- Group B (프로필): TICKET-007, 008 (병렬 가능, 단 Group A 완료 후)

**완료 기준**:
- ✅ 회원가입/로그인 플로우 테스트 통과
- ✅ 프로필 생성/조회/수정/삭제 동작 확인
- ✅ Supabase RLS 정책 적용 검증

---

### Wave 3: 뇌/손 레퍼런스 시스템 (5개 티켓)
**목표**: 레퍼런스 등록 및 OpenAI 임베딩

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-009 | 레퍼런스 등록 UI | ui | Frontend Developer | src/app/(dashboard)/profiles/[id]/references/page.tsx |
| TICKET-010 | OpenAI Embedding 서비스 | integration | AI/ML Engineer | src/lib/openai/embedding.ts |
| TICKET-011 | 뇌 레퍼런스 등록 API | api | Backend Developer | src/app/api/references/brain/route.ts |
| TICKET-012 | 손 레퍼런스 등록 API | api | Backend Developer | src/app/api/references/hand/route.ts |
| TICKET-013 | 레퍼런스 조회 및 삭제 | api | Backend Developer | src/app/api/references/[id]/route.ts |

**병렬 실행 전략**:
- TICKET-010 (Embedding 서비스) 먼저 구현
- TICKET-009, 011, 012 병렬 진행 (TICKET-010 완료 후)
- TICKET-013은 TICKET-011, 012 완료 후

**완료 기준**:
- ✅ 뇌/손 레퍼런스 등록 성공
- ✅ OpenAI 임베딩 생성 확인
- ✅ pgvector에 저장 및 유사도 검색 테스트

---

### Wave 4: AI 글 생성 엔진 (6개 티켓)
**목표**: LangChain 프롬프트, 플랫폼별 AI 생성

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-014 | 글쓰기 화면 UI | ui | Frontend Developer | src/app/(dashboard)/write/page.tsx |
| TICKET-015 | LangChain 프롬프트 시스템 | backend | AI/ML Engineer | src/lib/langchain/prompt-builder.ts |
| TICKET-016 | pgvector 유사도 검색 | backend | Backend Developer | src/lib/supabase/vector-search.ts |
| TICKET-017 | AI 글 생성 API (플랫폼별) | api | Backend Developer | src/app/api/generate/route.ts |
| TICKET-018 | 결과 미리보기 및 재생성 UI | ui | Frontend Developer | src/app/(dashboard)/result/page.tsx |
| TICKET-019 | 재생성 API | api | Backend Developer | src/app/api/regenerate/route.ts |

**병렬 실행 전략**:
- Group A (코어): TICKET-015, 016 먼저 구현
- Group B (API): TICKET-017, 019 (Group A 완료 후 병렬)
- Group C (UI): TICKET-014, 018 (Group B와 병렬 가능)

**완료 기준**:
- ✅ 글감 입력 → AI 생성 → 플랫폼별 결과 확인
- ✅ 인스타그램, 트위터, 블로그 각각 최적화 검증
- ✅ 한글/영어 생성 테스트

---

### Wave 5: SNS 연동 및 포스팅 (5개 티켓)
**목표**: Instagram, Twitter, LinkedIn OAuth 및 자동 포스팅

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-020 | SNS 계정 연동 UI | ui | Frontend Developer | src/app/(dashboard)/settings/sns/page.tsx |
| TICKET-021 | Instagram OAuth 연동 | integration | Integration Engineer | src/app/api/sns/instagram/connect/route.ts |
| TICKET-022 | Twitter OAuth 연동 | integration | Integration Engineer | src/app/api/sns/twitter/connect/route.ts |
| TICKET-023 | LinkedIn OAuth 연동 | integration | Integration Engineer | src/app/api/sns/linkedin/connect/route.ts |
| TICKET-024 | 자동 포스팅 API | api | Backend Developer | src/app/api/sns/post/route.ts |

**병렬 실행 전략**:
- TICKET-020 (UI) 먼저 구현
- TICKET-021, 022, 023 (OAuth) 병렬 진행
- TICKET-024 (포스팅 API)는 OAuth 완료 후

**완료 기준**:
- ✅ Instagram, Twitter, LinkedIn 계정 연동 성공
- ✅ 자동 포스팅 테스트 (실제 SNS에 글 업로드 확인)

---

### Wave 6: 히스토리 및 대시보드 (3개 티켓)
**목표**: 생성 기록 조회 및 사용 통계

| Ticket ID | 제목 | 타입 | 담당자 | 출력 파일 |
|-----------|------|------|--------|----------|
| TICKET-025 | 히스토리 화면 UI | ui | Frontend Developer | src/app/(dashboard)/history/page.tsx |
| TICKET-026 | 생성 기록 조회 API | api | Backend Developer | src/app/api/history/route.ts |
| TICKET-027 | 사용 통계 대시보드 (선택사항) | ui | Frontend Developer | src/app/(dashboard)/dashboard/page.tsx |

**병렬 실행 전략**:
- TICKET-025, 026 병렬 진행
- TICKET-027은 선택사항 (나중에 구현 가능)

**완료 기준**:
- ✅ 생성 기록 목록 조회 성공
- ✅ 플랫폼별 필터링 동작 확인

---

## 7️⃣ API 명세

**위치**: `anyon-docs/dev-plan/api-spec.md`

### 주요 API 엔드포인트 (25개)

#### 인증 (4개)
- `POST /api/auth/signup` - 회원가입
- `POST /api/auth/login` - 로그인
- `POST /api/auth/logout` - 로그아웃
- `POST /api/auth/google` - Google OAuth

#### 프로필 (5개)
- `GET /api/profiles` - 목록 조회
- `POST /api/profiles` - 생성
- `GET /api/profiles/:id` - 상세 조회
- `PUT /api/profiles/:id` - 수정
- `DELETE /api/profiles/:id` - 삭제

#### 레퍼런스 (5개)
- `POST /api/references/brain` - 뇌 레퍼런스 등록
- `POST /api/references/hand` - 손 레퍼런스 등록
- `GET /api/references/:id` - 조회
- `DELETE /api/references/:id` - 삭제

#### AI 생성 (2개)
- `POST /api/generate` - AI 글 생성
- `POST /api/regenerate` - 재생성

#### SNS 연동 (6개)
- `GET /api/sns/accounts` - 연동 계정 목록
- `POST /api/sns/instagram/connect` - Instagram OAuth
- `POST /api/sns/twitter/connect` - Twitter OAuth
- `POST /api/sns/linkedin/connect` - LinkedIn OAuth
- `POST /api/sns/post` - 자동 포스팅
- `DELETE /api/sns/accounts/:platform` - 연동 해제

#### 히스토리 (2개)
- `GET /api/history` - 생성 기록 조회
- `GET /api/stats` - 사용 통계

---

## 8️⃣ 에이전트별 작업 할당

| 에이전트 | 담당 티켓 수 | Wave별 분포 |
|---------|------------|------------|
| **Scaffolding Engineer** | 3개 | W1(3) |
| **Database Architect** | 1개 | W1(1) |
| **Backend Developer** | 9개 | W2(2), W3(3), W4(2), W5(1), W6(1) |
| **Frontend Developer** | 8개 | W2(2), W3(1), W4(2), W5(1), W6(2) |
| **AI/ML Engineer** | 3개 | W3(1), W4(2) |
| **Integration Engineer** | 3개 | W5(3) |
| **총합** | **27개** | - |

---

## 9️⃣ pm-executor 실행 순서

PM Executor가 이 실행 계획을 기반으로 개발을 진행합니다:

### 단계 1: execution-plan.md 로드
- 6개 Wave, 27개 티켓 정보 파싱
- 의존성 그래프 생성

### 단계 2: Wave 1 시작
- **병렬 그룹 A**: TICKET-001, 002, 004 (독립 실행)
- **순차 실행**: TICKET-003 (TICKET-002 완료 후)

**검증**:
```bash
npm run dev          # Next.js 실행 확인
npm run build        # 빌드 성공 확인
npx prisma studio    # DB 연결 확인
```

### 단계 3: Wave 1 완료 대기
- 모든 티켓 완료 확인
- 테스트 실행
- 다음 Wave로 진행

### 단계 4: Wave 2 시작
- **병렬 그룹 A**: TICKET-005, 006 (인증)
- **병렬 그룹 B**: TICKET-007, 008 (프로필, Group A 완료 후)

**검증**:
```bash
# E2E 테스트: 회원가입 → 로그인 → 프로필 생성
npm run test:e2e
```

### 단계 5: Wave 2 완료 대기

### 단계 6-10: Wave 3-6 반복 실행
각 Wave마다:
1. 티켓 읽기 (Epic 파일에서)
2. 병렬 실행 가능 여부 판단
3. 에이전트 호출 (실제 구현)
4. 검증 명령어 실행
5. 테스트 통과 확인
6. 다음 Wave로 진행

### 단계 11: 최종 통합 테스트
- 전체 사용자 플로우 테스트
  - 회원가입 → 로그인
  - 프로필 생성
  - 뇌/손 레퍼런스 등록
  - 글감 입력 → AI 생성
  - SNS 연동 → 자동 포스팅
  - 히스토리 조회

---

## 🔟 예상 타임라인

### Phase 1: 기반 구축 (1-2주)
- **Week 1**: Wave 1 (인프라) + Wave 2 (인증/프로필)
- **Deliverable**: 회원가입/로그인 + 프로필 관리 동작

### Phase 2: 핵심 기능 (2주)
- **Week 2**: Wave 3 (레퍼런스 시스템)
- **Week 3-4**: Wave 4 (AI 글 생성 엔진)
- **Deliverable**: 레퍼런스 등록 → AI 글 생성 전체 플로우 동작

### Phase 3: 연동 및 완성 (1주)
- **Week 5**: Wave 5 (SNS 연동) + Wave 6 (히스토리)
- **Deliverable**: SNS 자동 포스팅 + 히스토리 조회

### Phase 4: 최종 테스트 & 배포 (며칠)
- E2E 테스트
- 성능 최적화
- 프로덕션 배포

**총 예상 기간**: **5-6주**

---

## 1️⃣1️⃣ 성공 기준

### MVP 완료 조건
- ✅ 모든 27개 티켓 구현 완료
- ✅ 6개 Wave 모두 검증 통과
- ✅ 전체 E2E 테스트 통과
- ✅ Vercel 프로덕션 배포 성공
- ✅ Instagram, Twitter 자동 포스팅 실제 동작 확인

### 품질 기준
- ✅ TypeScript 타입 에러 0개
- ✅ ESLint 경고 0개
- ✅ 빌드 성공 (Next.js build)
- ✅ 페이지 로딩 속도 < 1초 (FCP)
- ✅ API 응답 시간 < 500ms (P95)
- ✅ AI 생성 시간 < 10초 (GPT-4)

### 보안 기준
- ✅ Supabase RLS 정책 적용
- ✅ OAuth 토큰 AES-256 암호화
- ✅ JWT 토큰 만료 시간 설정 (1시간)
- ✅ Rate Limiting 적용 (분당 10회, 시간당 100회)

---

## 1️⃣2️⃣ 위험 요소 및 대응 방안

### 기술적 위험
| 위험 | 확률 | 영향 | 대응 방안 |
|-----|------|------|----------|
| OpenAI API 비용 초과 | 중 | 중 | 무료 tier 한도 모니터링, GPT-4-turbo 사용 |
| Twitter API 연동 실패 | 중 | 낮 | LinkedIn/Instagram 먼저 구현, Twitter는 수동 복사로 우회 |
| pgvector 성능 이슈 | 낮 | 중 | IVFFlat 인덱스 최적화, 레퍼런스 수 제한 (프로필당 최대 10개) |

### 일정 위험
| 위험 | 확률 | 영향 | 대응 방안 |
|-----|------|------|----------|
| AI 생성 품질 낮음 | 중 | 고 | 프롬프트 템플릿 반복 개선, 사용자 피드백 반영 |
| Wave 4 (AI) 지연 | 중 | 고 | Wave 5-6 병렬 진행, 우선순위 재조정 |

---

## 1️⃣3️⃣ 다음 단계

이 실행 계획이 완료되면:

1. **PM Executor 실행**
   ```bash
   # PM Executor가 execution-plan.md를 읽고 실행
   pm-executor --plan anyon-docs/dev-plan/execution-plan.md
   ```

2. **Wave별 진행**
   - Wave 1 → Wave 2 → ... → Wave 6 순차 실행
   - 각 Wave마다 티켓 상세 문서 참조
   - 에이전트가 자율적으로 구현

3. **PM Reviewer 검토** (각 Wave 완료 후)
   - 코드 리뷰
   - 테스트 검증
   - 승인 후 다음 Wave 진행

4. **최종 완료**
   - 모든 Wave 완료 시 `DEVELOPMENT_COMPLETE.md` 생성
   - 프로덕션 배포
   - 사용자 피드백 수집

---

**문서 버전**: 1.0
**최종 수정**: 2025-12-29

---

## 📚 관련 문서

- **Epic 상세**: `anyon-docs/dev-plan/epics/*.md`
- **API 명세**: `anyon-docs/dev-plan/api-spec.md`
- **설계 문서**:
  - PRD: `anyon-docs/planning/prd.md`
  - UX: `anyon-docs/planning/ui-ux.html`
  - UI Design: `anyon-docs/planning/design-guide.md`
  - TRD: `anyon-docs/planning/trd.md`
  - Architecture: `anyon-docs/planning/architecture.md`
  - ERD: `anyon-docs/planning/erd.md`
