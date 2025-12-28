# Creator AI - System Architecture

**작성일:** 2025-12-29

---

## 메타데이터

```yaml
project_name: Creator AI
architecture_pattern: JAMstack with BaaS
scale_tier: MVP/테스트
key_components_list:
  - Next.js Frontend
  - Supabase BaaS
  - LangChain AI Engine
  - SNS API Integrations
data_flow_paths_list:
  - 사용자 입력 → AI 생성 → 플랫폼별 배포
  - 레퍼런스 등록 → 벡터 임베딩 → 스타일 학습
```

---

## 아키텍처 패턴

**패턴**: JAMstack + BaaS (Backend as a Service)

**선택 이유**:
- **PRD 요구사항**: MVP를 빠르게 검증하고, 필요 시 확장
- **팀 규모**: 1-2명의 개발자로 시작 → 백엔드 서버 관리 부담 제거
- **비용**: MVP 단계에서 무료 tier 최대 활용 (월 1-3만원)
- **유사 서비스 사례**: Teachable(100,000+ 크리에이터), Codedamn(멀티플랫폼) 모두 JAMstack 사용

**쉽게 설명하면**:
- **모놀리식 (식당 하나)**: 모든 기능이 하나의 큰 서버에 있음 → 관리하기 쉽지만 나중에 확장 어려움
- **JAMstack (배달 주문)**: 화면(Next.js)은 Vercel에서, 데이터(Supabase)는 따로, AI(OpenAI)는 또 따로 → 각자 전문가에게 맡김
- **우리 선택**: JAMstack - 작은 팀이 빠르게 시작하기 좋고, 비용도 저렴!

---

## 시스템 구성도

### 전체 구조 (비유: 식당)

```
┌─────────────────────────────────────────────────────────────┐
│  👤 손님 (사용자 - 크리에이터)                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  🖥️ 매장 (화면 - Next.js + shadcn/ui)                        │
│  → 사용자가 보는 프로필 관리, 글쓰기, 에디터 화면              │
│  → Vercel Edge Network에서 전 세계 어디서든 빠르게            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  👨‍🍳 주방 (AI 엔진 - LangChain + OpenAI)                      │
│  → 뇌/손 레퍼런스 학습                                         │
│  → 플랫폼별 글 생성 (인스타/트위터/블로그...)                  │
│  → pgvector로 유사 스타일 검색                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  🗄️ 창고 (데이터베이스 - Supabase PostgreSQL)                 │
│  → 사용자, 프로필, 레퍼런스, 생성 기록 저장                    │
│  → Prisma ORM으로 타입 안전하게 관리                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  📤 배달 (SNS API - 인스타/트위터/링크드인...)                 │
│  → 생성된 글을 각 플랫폼에 자동 포스팅                         │
│  → Mixpost 로직 참고해서 11개 플랫폼 지원                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 컴포넌트 설명

### Frontend Layer

#### Next.js Application (매장)
- **역할**: 사용자가 상호작용하는 모든 화면
- **기술**: Next.js 15 (App Router) + shadcn/ui + Tailwind CSS
- **주요 페이지**:
  - `/` - 로그인/회원가입
  - `/profiles` - 프로필 목록 및 관리
  - `/profiles/[id]/references` - 뇌/손 레퍼런스 등록
  - `/write` - 글감 입력 및 생성
  - `/result` - 플랫폼별 결과 미리보기 및 수정
  - `/history` - 생성 기록
  - `/settings` - SNS 계정 연동, 설정

**비개발자 설명**:
식당의 메뉴판, 주문 화면, 결제 화면처럼 사용자가 직접 보고 클릭하는 모든 부분이에요. Next.js는 "메뉴판을 예쁘게 만들고, 주문을 빠르게 받는" 역할을 합니다.

#### State Management (Zustand)
- **역할**: 프로필 선택, 레퍼런스 목록, 생성 진행 상태 등 앱 전체 상태 관리
- **기술**: Zustand (2KB, 가벼움)

---

### Backend Layer

#### API Server (Next.js API Routes)
- **역할**: Frontend와 Supabase/OpenAI 사이의 중간 다리
- **주요 엔드포인트**:
  - `POST /api/auth/signup` - 회원가입
  - `POST /api/auth/login` - 로그인
  - `GET /api/profiles` - 프로필 목록
  - `POST /api/references` - 레퍼런스 등록 (뇌/손 선택)
  - `POST /api/generate` - AI 글 생성 요청
  - `POST /api/sns/post` - SNS 포스팅

**비개발자 설명**:
식당 직원이 주문을 받아서 주방에 전달하는 역할이에요. "손님이 인스타그램용 글을 원하네? AI 주방장한테 전달!"

#### AI Engine (LangChain + OpenAI)
- **역할**: 뇌/손 레퍼런스 학습, 플랫폼별 글 생성
- **프로세스**:
  1. 사용자가 "뇌에 저장" 클릭 → OpenAI text-embedding-3-small로 벡터화 → pgvector에 저장
  2. 사용자가 "손에 저장" 클릭 → 동일하게 벡터화 → 분리 저장
  3. 글 생성 요청 → 뇌 레퍼런스 검색 (유사도 기반) → 손 레퍼런스 검색 → LangChain으로 프롬프트 조합 → GPT-4 생성

**비개발자 설명**:
AI는 "똑똑한 주방장"이에요. 여러분이 좋아하는 요리법(뇌)과 플레이팅 스타일(손)을 학습해서, 주문이 들어오면 딱 맞춰서 요리를 만들어줍니다!

#### Authentication Service
- **역할**: 사용자 로그인, 회원가입, 세션 관리
- **기술**: Supabase Auth
- **지원 방식**:
  - 이메일/비밀번호
  - 구글 OAuth
  - (향후) 카카오 OAuth

**비개발자 설명**:
식당 입구의 "예약 확인"이에요. 누가 들어왔는지 확인하고, VIP 손님인지 체크합니다.

---

### Database Layer

#### PostgreSQL (Supabase)
- **역할**: 모든 데이터 저장
- **주요 테이블**:
  - `users` - 사용자 정보
  - `profiles` - 프로필 (1사용자 → N프로필)
  - `brain_references` - 뇌 레퍼런스 (지식/내용)
  - `hand_references` - 손 레퍼런스 (말투/스타일)
  - `generated_posts` - 생성된 글 기록
  - `sns_accounts` - 연동된 SNS 계정

**비개발자 설명**:
식당의 "재고 창고"예요. 누가 어떤 프로필을 만들었는지, 어떤 레퍼런스를 저장했는지 모두 기록됩니다.

#### Vector Store (pgvector)
- **역할**: 뇌/손 레퍼런스를 벡터로 저장해서 "유사한 스타일" 검색
- **기술**: Supabase pgvector 확장
- **예시**:
  - 사용자가 "카페에서 일한 이야기" 입력
  - → pgvector가 비슷한 주제의 뇌 레퍼런스 찾기
  - → 그 스타일로 글 생성

**비개발자 설명**:
도서관의 "추천 시스템"이에요. "이 책 좋아하면 저 책도 좋아할 거예요" 같은 느낌으로, 비슷한 스타일을 자동으로 찾아줍니다.

---

### Infrastructure Layer

#### Hosting (Vercel)
- **역할**: Next.js 앱을 전 세계에 배포
- **특징**:
  - Git push → 자동 배포
  - Preview 환경 (PR마다 별도 URL)
  - Edge Network (한국, 미국, 유럽 어디서든 빠름)

**비개발자 설명**:
"배달의민족" 같은 거예요. 식당(앱)을 전국 어디서나 빠르게 접속할 수 있게 해줍니다.

#### Monitoring (Sentry + Vercel Analytics)
- **Sentry**: 에러 발생 시 자동으로 알림 (무료 tier: 월 5,000 이벤트)
- **Vercel Analytics**: 사용자 수, 페이지 로딩 속도 등 분석

**비개발자 설명**:
식당의 "CCTV + 온도계"예요. 뭔가 잘못되면 즉시 알려주고, 손님이 얼마나 많이 왔는지 기록합니다.

---

## 데이터 흐름

### 비개발자 스토리텔링

**철수의 하루:**
1. 철수는 Creator AI 앱을 열어요 → Next.js 화면이 보여요
2. "일상 계정" 프로필 선택 → Supabase에서 프로필 정보 가져옴
3. "오늘 카페에서 일한 이야기" 글감 입력 → Next.js API로 전달
4. AI 엔진이 "일상 계정"의 뇌/손 레퍼런스 검색 → pgvector가 유사 스타일 찾음
5. LangChain이 프롬프트 조합 → OpenAI GPT-4가 인스타/트위터/블로그용 글 3개 생성
6. 철수가 미리보기 확인 → "좋아!" 클릭
7. SNS API가 인스타그램, 트위터에 자동 포스팅!

---

### 인증 플로우

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Next as Next.js
    participant Supabase as Supabase Auth

    User->>Next: 회원가입 (이메일/비밀번호)
    Next->>Supabase: supabase.auth.signUp()
    Supabase->>Supabase: 이메일 인증 메일 발송
    User->>User: 이메일 인증 클릭
    Supabase->>Next: JWT 토큰 발급
    Next->>User: 로그인 완료, 프로필 목록 화면
```

**비개발자 설명**:
1. 이메일/비밀번호 입력 → 회원가입 버튼 클릭
2. Supabase가 "인증 메일" 발송 (Gmail 확인)
3. 메일 속 링크 클릭 → 계정 활성화
4. 자동 로그인 → 프로필 목록 화면으로!

---

### 핵심 기능: AI 글 생성 플로우

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Next as Next.js
    participant DB as Supabase DB
    participant Vector as pgvector
    participant AI as LangChain+OpenAI

    User->>Next: 글감 입력 + 플랫폼 선택
    Next->>DB: 선택한 프로필 조회
    DB->>Next: 프로필 정보 반환
    Next->>Vector: 뇌 레퍼런스 유사도 검색
    Vector->>Next: 관련 뇌 레퍼런스 (top 3)
    Next->>Vector: 손 레퍼런스 유사도 검색
    Vector->>Next: 관련 손 레퍼런스 (top 3)
    Next->>AI: 프롬프트 조합 (뇌+손+플랫폼)
    AI->>AI: GPT-4 생성 (인스타/트위터/블로그)
    AI->>Next: 플랫폼별 글 3개 반환
    Next->>DB: generated_posts에 저장
    Next->>User: 미리보기 화면 표시
```

**비개발자 스토리텔링**:
1. 사용자: "오늘 카페에서 일한 이야기를 인스타, 트위터, 블로그에 올리고 싶어!"
2. Next.js: "알겠어! 먼저 '일상 계정' 프로필 정보 가져올게."
3. pgvector: "카페, 일, 일상 같은 키워드의 뇌 레퍼런스 3개 찾았어!"
4. pgvector: "밝고 친근한 말투의 손 레퍼런스도 3개 찾았어!"
5. LangChain: "이 6개 레퍼런스 스타일로 인스타용은 감성적으로, 트위터용은 간결하게, 블로그용은 길게 써야지!"
6. OpenAI: "완성! 인스타용 글, 트위터용 글, 블로그용 글 여기 있어요!"
7. 사용자: "우와! 딱 내 스타일이네!"

---

### 레퍼런스 등록 플로우

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Next as Next.js
    participant AI as OpenAI Embedding
    participant Vector as pgvector
    participant DB as Supabase DB

    User->>Next: 텍스트 붙여넣기 + "뇌에 저장" 클릭
    Next->>AI: text-embedding-3-small 호출
    AI->>Next: 벡터 반환 (1536차원)
    Next->>Vector: 벡터 저장 (brain_references 테이블)
    Next->>DB: 원본 텍스트 저장
    Next->>User: "뇌 레퍼런스 등록 완료!"
```

**비개발자 설명**:
1. 좋아하는 블로거의 글 복사 → 붙여넣기
2. "뇌에 저장" 버튼 클릭
3. AI가 그 글의 "특징"을 숫자로 변환 (1536개 숫자!)
4. pgvector가 그 숫자들을 저장 → 나중에 비슷한 스타일 찾을 때 사용!

---

### SNS 포스팅 플로우

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Next as Next.js
    participant SNS as SNS API (인스타/트위터)
    participant DB as Supabase DB

    User->>Next: "전체 승인 및 포스팅" 클릭
    Next->>DB: SNS 계정 연동 정보 조회
    DB->>Next: Access Token 반환
    Next->>SNS: POST /instagram/media (인스타그램 API)
    SNS->>Next: 포스팅 성공
    Next->>SNS: POST /tweets (트위터 API)
    SNS->>Next: 포스팅 성공
    Next->>DB: 포스팅 기록 저장
    Next->>User: "포스팅 완료!"
```

**비개발자 설명**:
1. 생성된 글 확인 → "좋아, 올려!" 클릭
2. Next.js가 인스타그램에 "이 글 올려줘" 요청 (API 호출)
3. 인스타그램: "알았어, 올렸어!"
4. Next.js가 트위터에도 동일하게 요청
5. 모두 완료 → "포스팅 완료!" 알림

---

## API 아키텍처

### API 타입: REST API

**Base URL**: `https://creator-ai.vercel.app/api`

**Authentication**: Bearer Token (Supabase JWT)
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### API Endpoints

#### Authentication
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/auth/signup` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| POST | `/api/auth/logout` | 로그아웃 |
| POST | `/api/auth/reset-password` | 비밀번호 재설정 |

#### Profiles
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/profiles` | 프로필 목록 조회 |
| POST | `/api/profiles` | 새 프로필 생성 |
| GET | `/api/profiles/:id` | 특정 프로필 조회 |
| PUT | `/api/profiles/:id` | 프로필 수정 |
| DELETE | `/api/profiles/:id` | 프로필 삭제 |

#### References (뇌/손)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/profiles/:id/references` | 특정 프로필의 레퍼런스 목록 |
| POST | `/api/references` | 새 레퍼런스 등록 (뇌 or 손) |
| DELETE | `/api/references/:id` | 레퍼런스 삭제 |

#### AI Generation
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/generate` | AI 글 생성 요청 |
| POST | `/api/regenerate` | 재생성 요청 |

**Request Body 예시**:
```json
{
  "profile_id": "uuid",
  "topic": "오늘 카페에서 일한 이야기",
  "platforms": ["instagram", "twitter", "blog"],
  "language": "ko"
}
```

**Response 예시**:
```json
{
  "generated_posts": [
    {
      "platform": "instagram",
      "content": "오늘 카페에서 작업하는 시간이 정말 행복했어요 ☕\n\n...",
      "hashtags": ["#카페", "#일상", "#작업"]
    },
    {
      "platform": "twitter",
      "content": "카페에서 혼자 일하는 시간 = 최고의 힐링...",
      "char_count": 98
    }
  ]
}
```

#### SNS Integration
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/sns/accounts` | 연동된 SNS 계정 목록 |
| POST | `/api/sns/connect` | SNS 계정 연동 (OAuth) |
| POST | `/api/sns/post` | SNS 포스팅 |

### Error Handling 표준

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "글감을 입력해주세요.",
    "details": {
      "field": "topic",
      "constraint": "required"
    }
  }
}
```

**Error Codes**:
- `UNAUTHORIZED` (401) - 인증 필요
- `FORBIDDEN` (403) - 권한 없음
- `NOT_FOUND` (404) - 리소스 없음
- `INVALID_INPUT` (400) - 잘못된 입력
- `RATE_LIMIT_EXCEEDED` (429) - API 호출 제한 초과
- `INTERNAL_ERROR` (500) - 서버 오류

### Rate Limiting

| Tier | 제한 |
|------|------|
| 무료 (MVP) | 분당 10회, 시간당 100회 |
| 유료 (성장기) | 분당 60회, 시간당 1,000회 |

**비개발자 설명**:
API는 "식당 메뉴판"이에요. "회원가입 해주세요", "프로필 만들어주세요", "AI 글 생성해주세요" 같은 요청을 보낼 수 있는 메뉴 목록입니다!

---

## 데이터베이스 아키텍처

### Database: PostgreSQL (via Supabase)

**Connection**: Supabase 자동 연결 풀링 (최대 15 connections in 무료 tier)

### 주요 테이블 프리뷰

#### users (사용자)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK, Supabase Auth 연동 |
| email | varchar | 이메일 |
| created_at | timestamp | 가입일 |

#### profiles (프로필)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| name | varchar | 프로필 이름 (예: "일상 계정") |
| created_at | timestamp | 생성일 |

#### brain_references (뇌 레퍼런스)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| profile_id | uuid | FK → profiles |
| label | varchar | 레퍼런스 이름 (예: "내 글", "A 인플루언서") |
| content | text | 원본 텍스트 |
| embedding | vector(1536) | OpenAI 임베딩 벡터 (pgvector) |
| created_at | timestamp | 등록일 |

#### hand_references (손 레퍼런스)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| profile_id | uuid | FK → profiles |
| label | varchar | 레퍼런스 이름 |
| content | text | 원본 텍스트 |
| embedding | vector(1536) | OpenAI 임베딩 벡터 (pgvector) |
| created_at | timestamp | 등록일 |

#### generated_posts (생성된 글)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| profile_id | uuid | FK → profiles |
| topic | text | 글감 |
| platform | varchar | 플랫폼 (instagram, twitter, blog...) |
| content | text | 생성된 글 |
| posted | boolean | 포스팅 여부 |
| created_at | timestamp | 생성일 |

#### sns_accounts (SNS 계정)
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| user_id | uuid | FK → users |
| platform | varchar | 플랫폼 (instagram, twitter...) |
| account_id | varchar | SNS 계정 ID |
| access_token | text | OAuth 토큰 (암호화) |
| refresh_token | text | Refresh 토큰 |
| expires_at | timestamp | 토큰 만료일 |

### 테이블 간 관계

```
users (1) ──→ (N) profiles
profiles (1) ──→ (N) brain_references
profiles (1) ──→ (N) hand_references
users (1) ──→ (N) generated_posts
users (1) ──→ (N) sns_accounts
```

### Indexing 전략

```sql
-- 자주 조회되는 컬럼
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_brain_references_profile_id ON brain_references(profile_id);
CREATE INDEX idx_hand_references_profile_id ON hand_references(profile_id);

-- 벡터 유사도 검색 (pgvector)
CREATE INDEX idx_brain_embedding ON brain_references USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX idx_hand_embedding ON hand_references USING ivfflat (embedding vector_cosine_ops);

-- 생성 기록 정렬
CREATE INDEX idx_generated_posts_created_at ON generated_posts(created_at DESC);
```

### Caching 전략

**Supabase Caching**:
- `GET /api/profiles` - 5분 캐싱 (프로필 자주 안 바뀜)
- `GET /api/references` - 10분 캐싱 (레퍼런스 자주 안 바뀜)

**비개발자 설명**:
데이터베이스는 "도서관"이에요. users 테이블은 "회원증", profiles는 "대출 기록", references는 "책 목록"처럼 각 정보를 정리해서 보관합니다!

---

## 배포 아키텍처

### 비개발자 설명

배포는 "식당 오픈"이에요!
1. **개발 환경** (dev): 주방에서 레시피 테스트
2. **스테이징 환경** (staging): 친구들 초대해서 시식
3. **프로덕션 환경** (production): 정식 오픈, 손님 받음

---

### 배포 구조

| 환경 | URL | 용도 | 배포 방법 |
|-----|-----|------|----------|
| Development | localhost:3000 | 로컬 개발 | `npm run dev` |
| Staging | `pr-123.vercel.app` | PR 테스트 | Vercel 자동 생성 (PR마다) |
| Production | `creator-ai.com` | 실서비스 | Git push to `main` → Vercel 자동 배포 |

### Frontend 배포 (Next.js → Vercel)

```bash
# 1. GitHub에 코드 push
git push origin main

# 2. Vercel이 자동으로:
#    - Next.js 빌드
#    - Edge Network에 배포
#    - 전 세계 CDN으로 배포
```

**Vercel Edge Locations**:
- 🇰🇷 서울
- 🇯🇵 도쿄
- 🇺🇸 샌프란시스코, 뉴욕
- 🇪🇺 런던, 프랑크푸르트

→ 전 세계 어디서든 50ms 이내 응답!

### Backend 배포 (Supabase)

- **Database**: Supabase 클라우드 (자동 관리)
- **Migration**: Prisma migrate
  ```bash
  npx prisma migrate deploy
  ```

### Environment Variables 관리

**Vercel Environment Variables**:
```bash
# Production
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx (암호화)
OPENAI_API_KEY=xxx (암호화)

# Staging (PR Preview)
NEXT_PUBLIC_SUPABASE_URL=https://staging.supabase.co
...
```

### Domain 및 SSL

- **도메인**: Vercel에서 자동 SSL (Let's Encrypt)
- **Custom Domain**: `creator-ai.com` → Vercel DNS 연결
- **HTTPS**: 자동 활성화 (무료)

---

### CI/CD Pipeline

```mermaid
graph LR
    A[Git Push] --> B[Vercel Detect]
    B --> C[Install Dependencies]
    C --> D[Run Tests]
    D --> E[Build Next.js]
    E --> F[Deploy to Edge]
    F --> G[Run Smoke Tests]
    G --> H[✓ Deployment Success]
```

**자동화 단계**:
1. **Trigger**: `git push` to `main` 브랜치
2. **Install**: `pnpm install` (의존성 설치)
3. **Test**: `pnpm test` (Jest 단위 테스트 실행)
4. **Build**: `next build` (프로덕션 빌드)
5. **Deploy**: Vercel Edge Network에 배포
6. **Smoke Test**: `/api/health` 엔드포인트 확인
7. **Notify**: Slack 알림 (성공/실패)

**비개발자 설명**:
코드 변경 → GitHub에 올리기 → Vercel이 자동으로 "테스트 → 빌드 → 배포" → 5분 후 실서비스 반영! 마치 배달의민족에 메뉴 추가하면 자동으로 앱에 보이는 것처럼!

---

## 확장성 아키텍처

### 비개발자 설명

확장성은 "식당이 커지는 과정"이에요!
- **Phase 1**: 작은 카페 (테이블 5개)
- **Phase 2**: 중형 식당 (테이블 20개)
- **Phase 3**: 프랜차이즈 (전국 지점)

---

### Phase 1: MVP (0-100 사용자)

**사용자 수**: 0-100명
**예상 트래픽**: 월 1,000 AI 생성 요청

**아키텍처**:
```
Next.js (Vercel Hobby) ──→ Supabase (Free Tier) ──→ OpenAI API
```

**서버 구성**:
- Vercel Hobby: 100GB 대역폭, 10만 서버리스 호출
- Supabase Free: 50,000 MAU, 500MB DB, 1GB 스토리지

**예상 비용**:
| 항목 | 비용 |
|-----|------|
| Vercel | ₩0 |
| Supabase | ₩0 |
| OpenAI API | ₩10,000 - 30,000 (사용량 기반) |
| **총합** | **₩10,000 - 30,000/월** |

**비개발자 설명**:
작은 카페예요. 손님 100명까지는 무료로 운영 가능! AI만 사용한 만큼 돈 내면 돼요.

---

### Phase 2: Growth (100-1,000 사용자)

**사용자 수**: 100-1,000명
**예상 트래픽**: 월 10,000 AI 생성 요청

**아키텍처**:
```
Next.js (Vercel Pro) ──→ Supabase (Pro Tier)
                     ──→ OpenAI API
                     ──→ Redis (Upstash) - Caching
```

**Scaling 전략**:
1. **Database Read Replicas**: Supabase Pro → Read Replica 활성화
   - 읽기 요청 분산 (프로필 조회, 레퍼런스 목록)
2. **CDN Caching**: Vercel Edge Caching
   - 정적 자산 (이미지, CSS) 캐싱
3. **API Rate Limiting**: 사용자당 시간당 100회 제한

**추가 컴포넌트**:
- **Redis (Upstash)**: 자주 조회되는 프로필 정보 캐싱 (10분)
- **CDN**: Vercel Edge Network (자동)

**예상 비용**:
| 항목 | 비용 |
|-----|------|
| Vercel Pro | ₩26,000 ($20/월) |
| Supabase Pro | ₩33,000 ($25/월) |
| Redis (Upstash) | ₩0 (Free Tier 충분) |
| OpenAI API | ₩50,000 - 150,000 |
| Twitter API | ₩130,000 ($100/월, Basic) |
| **총합** | **₩110,000 - 210,000/월** |

**비개발자 설명**:
중형 식당으로 확장! 주방장(AI) 1명으로는 부족해서, 보조 주방장(Redis 캐싱) 추가했어요. 배달(SNS API)도 더 많이 해야 해서 트위터 API 유료로!

---

### Phase 3: Scale (1,000+ 사용자)

**사용자 수**: 1,000-10,000명
**예상 트래픽**: 월 100,000 AI 생성 요청

**아키텍처**:
```
                    ┌──→ Supabase Read Replica 1
Next.js (Vercel Pro)│──→ Supabase Read Replica 2
                    │──→ Supabase Primary (Write)
                    │
                    ├──→ Redis (Upstash Pro) - Caching
                    ├──→ OpenAI API (대량 할인 협상)
                    └──→ Background Jobs (Vercel Serverless Functions)
```

**Advanced Scaling**:
1. **Database Sharding**: 사용자 ID 기반으로 DB 분산
   - 0-499: Shard 1
   - 500-999: Shard 2
2. **Load Balancer**: Vercel Edge (자동)
3. **Background Jobs**: AI 생성을 비동기 처리 (BullMQ)
   - 사용자 요청 → 즉시 응답 → 백그라운드에서 생성
4. **Auto-scaling**: Vercel Serverless Functions 자동 확장

**예상 비용**:
| 항목 | 비용 |
|-----|------|
| Vercel Pro + 사용량 | ₩50,000+ |
| Supabase Team | ₩33,000 + 사용량 |
| Redis Pro | ₩30,000 |
| OpenAI API | ₩200,000+ (대량 할인) |
| Twitter API | ₩130,000 |
| **총합** | **₩300,000+/월** |

**수익화 필요**:
- 무료 tier: 월 10회 생성 제한
- Pro tier: ₩9,900/월 (월 100회 생성)
- Business tier: ₩29,900/월 (무제한)

**비개발자 설명**:
프랜차이즈 확장! 여러 지점(Shards)으로 나누고, 주문 폭주 시 자동으로 주방장(Serverless Functions) 추가해요. 이제는 돈 벌어야 해서 유료 서비스 시작!

---

### Auto-scaling 규칙

**Vercel Serverless Functions**:
- CPU 사용률 > 70% → 자동으로 함수 인스턴스 추가
- Request Queue > 100 → 병렬 처리 증가

**Supabase**:
- Connection Pool 자동 조정 (15 → 100 connections)

**비개발자 설명**:
손님 몰리면 자동으로 직원(서버) 추가! 손님 없으면 직원 줄여서 비용 절약!

---

## 보안 아키텍처

### Network Security

**HTTPS**: 모든 통신 암호화 (Vercel 자동)
- SSL/TLS 1.3
- Let's Encrypt 인증서 (자동 갱신)

**CORS**: 도메인 화이트리스트
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://creator-ai.com' },
        ],
      },
    ]
  },
}
```

**Rate Limiting**: Vercel Edge Functions
- 동일 IP: 분당 60회 제한
- 동일 사용자: 시간당 100회 제한

**비개발자 설명**:
인터넷 통신에 "자물쇠" 걸어요! 도둑이 데이터를 훔쳐가지 못하게 HTTPS로 암호화합니다.

---

### Authentication Security

**Password Hashing**: Supabase Auth (bcrypt)
- 비밀번호 암호화 저장 (절대 평문 저장 안 함)

**JWT Token**:
- 만료 시간: 1시간
- Refresh Token: 30일

**2FA** (향후):
- 이메일 OTP
- Google Authenticator

**비개발자 설명**:
비밀번호를 "암호화"해서 저장해요. 해커가 DB를 훔쳐가도 비밀번호를 못 봐요!

---

### Authorization (권한)

**Row Level Security (RLS)**: Supabase
```sql
-- users는 자기 프로필만 볼 수 있음
CREATE POLICY "Users can view own profiles"
ON profiles
FOR SELECT
USING (auth.uid() = user_id);
```

**API Key 암호화**:
- OpenAI API Key: Vercel Environment Variables (암호화)
- SNS OAuth Token: Supabase DB에 AES-256 암호화 저장

**비개발자 설명**:
"내 집 열쇠는 나만 가져요!" 다른 사용자는 내 프로필을 못 봐요.

---

### Data Security

**Encryption at Rest**: Supabase (AES-256)
- 데이터베이스 자동 암호화

**Encryption in Transit**: HTTPS (TLS 1.3)
- 브라우저 ↔ Vercel ↔ Supabase 모든 통신 암호화

**Backup**: Supabase 자동 백업
- 일일 백업 (7일 보관)
- Point-in-time recovery (Pro tier)

**비개발자 설명**:
데이터를 "금고"에 보관해요! 저장할 때도 암호화, 전송할 때도 암호화!

---

### API Security

**Input Validation**: Zod
```typescript
const generateSchema = z.object({
  topic: z.string().min(10).max(500),
  platforms: z.array(z.enum(['instagram', 'twitter', 'blog'])),
})
```

**SQL Injection Prevention**: Prisma ORM
- 자동으로 SQL 쿼리 이스케이핑

**XSS Prevention**: Next.js 자동
- React의 `dangerouslySetInnerHTML` 사용 금지

**CSRF Protection**: Supabase Auth
- JWT 토큰 기반 (쿠키 안 씀)

**비개발자 설명**:
해커가 "나쁜 명령어"를 보내도 차단해요! SQL Injection, XSS 같은 공격 방어!

---

### Secrets Management

**Environment Variables**: Vercel
- 암호화 저장
- Production/Preview 환경 분리

**API Keys Rotation**:
- OpenAI API Key: 90일마다 교체 권장
- SNS OAuth Token: 자동 갱신 (Refresh Token)

**비개발자 설명**:
비밀번호를 "금고"에 보관해요! 개발자도 프로덕션 비밀번호를 못 봐요.

---

### Security Monitoring

**Sentry**: 에러 추적
- 비정상 로그인 시도 알림
- API 오류 실시간 알림

**Vercel Analytics**: DDoS 탐지
- 비정상 트래픽 패턴 감지

**비개발자 설명**:
"보안 카메라(CCTV)"예요! 이상한 행동 감지하면 즉시 알려줘요.

---

## 모니터링 및 로깅

### Monitoring (모니터링)

#### Application Monitoring (Sentry)

**추적 항목**:
- JavaScript 에러
- API 호출 실패
- 성능 병목 (느린 API)

**알림 조건**:
- Error Rate > 5% → Slack 알림
- API Response Time > 3초 → Email 알림

**비용**: 무료 tier (월 5,000 이벤트)

#### Infrastructure Monitoring (Vercel Analytics)

**추적 항목**:
- Request 수 (시간당)
- Response Time (P50, P95)
- Error Rate

**대시보드**: Vercel 대시보드에서 실시간 확인

#### User Analytics (Vercel Analytics)

**추적 항목**:
- 페이지 뷰
- 사용자 수 (DAU, MAU)
- 인기 기능 (어떤 플랫폼을 가장 많이 선택하는지)

**비개발자 설명**:
식당의 "매출 집계기"예요! 오늘 손님 몇 명 왔는지, 어떤 메뉴가 인기인지 확인해요.

---

### Logging (로깅)

#### 로깅 대상

**API Requests**:
```javascript
logger.info('API Request', {
  method: 'POST',
  path: '/api/generate',
  user_id: 'uuid',
  profile_id: 'uuid',
  platform: 'instagram',
})
```

**Errors**:
```javascript
logger.error('AI Generation Failed', {
  error: error.message,
  user_id: 'uuid',
  topic: '카페에서 일한 이야기',
})
```

**Auth Events**:
```javascript
logger.info('User Login', {
  user_id: 'uuid',
  email: 'user@example.com',
  ip: '123.456.789.0',
})
```

#### Log Levels

| Level | 설명 | 예시 |
|-------|------|------|
| ERROR | 오류 발생 | API 호출 실패, DB 연결 오류 |
| WARN | 경고 (서비스는 정상) | Rate limit 근접, Slow query |
| INFO | 일반 정보 | 사용자 로그인, AI 생성 요청 |
| DEBUG | 개발용 디버그 | 변수 값, 함수 호출 순서 |

#### Log Storage

**Vercel Logs**:
- Real-time logs (24시간 보관)
- Pro tier: 7일 보관

**Sentry**:
- Error logs (무제한 보관)
- Breadcrumbs (에러 발생 전 이벤트 추적)

#### Log Retention (보관 기간)

| 타입 | 보관 기간 |
|-----|----------|
| API Logs | 7일 |
| Error Logs | 90일 |
| Auth Logs | 180일 (보안) |

**비개발자 설명**:
식당의 "일일 보고서"예요! 오늘 무슨 일이 있었는지, 문제는 없었는지 기록해요.

---

### Alert 조건 (알림)

**Critical (즉시 알림 - Slack + Email)**:
- Error Rate > 10%
- API Response Time > 5초
- Database Connection 실패
- OpenAI API 호출 실패

**Warning (Slack 알림)**:
- Error Rate > 5%
- API Response Time > 3초
- Rate limit 90% 도달

**비개발자 설명**:
화재경보기예요! 위험한 일이 생기면 즉시 울려서 알려줘요.

---

## 성능 최적화

### Frontend Performance

#### Code Splitting (Next.js 자동)
```javascript
// 페이지별로 JS 파일 분리
import dynamic from 'next/dynamic'

const Editor = dynamic(() => import('@/components/Editor'), {
  loading: () => <p>Loading...</p>,
})
```

**효과**: 초기 로딩 시간 50% 감소

#### Asset Optimization

**이미지**:
- Next.js Image 컴포넌트 (자동 최적화)
- WebP 포맷 변환
- Lazy loading (스크롤 시 로드)

**CSS/JS**:
- Minification (자동)
- Gzip 압축 (자동)

**효과**: 페이지 크기 70% 감소

#### Caching

**Static Assets**:
- 1년 캐싱 (CSS, JS, 이미지)

**API Responses**:
- `GET /api/profiles`: 5분 캐싱 (SWR)
- `GET /api/references`: 10분 캐싱

**비개발자 설명**:
"메뉴판을 미리 외워두기"예요! 자주 보는 화면은 빠르게 보여줘요.

---

### Backend Performance

#### Database Optimization

**Indexes** (위에서 정의):
- 자주 조회되는 컬럼에 인덱스 생성
- pgvector 인덱스로 벡터 검색 10배 빨라짐

**Connection Pooling**:
- Supabase 자동 (최대 15 connections)

**Query Optimization**:
```sql
-- 나쁜 예 (N+1 문제)
SELECT * FROM profiles;
-- 각 프로필마다 레퍼런스 조회 (N번)

-- 좋은 예 (JOIN)
SELECT profiles.*, brain_references.*
FROM profiles
LEFT JOIN brain_references ON profiles.id = brain_references.profile_id;
```

#### API Optimization

**Compression**: Gzip/Brotli (Vercel 자동)

**Pagination**:
```javascript
// 한 번에 100개씩만 조회
GET /api/generated-posts?page=1&limit=20
```

#### Background Jobs (향후)

**BullMQ** (Redis 기반):
- AI 생성을 비동기 처리
- 사용자는 즉시 응답 받고, 백그라운드에서 생성

**비개발자 설명**:
"주문 대기 번호"예요! 주문하면 번호 받고, 나중에 완성되면 알려줘요.

---

### Performance Targets

| 항목 | 목표 | 현재 (예상) |
|-----|------|------------|
| 페이지 로딩 (FCP) | < 1초 | 0.8초 |
| API 응답 (P95) | < 500ms | 300ms |
| AI 생성 (GPT-4) | < 10초 | 8초 |
| 데이터베이스 쿼리 | < 100ms | 50ms |

**비개발자 설명**:
"주문 → 서빙 시간"이에요! 빠를수록 좋아요. 1초 안에 화면 뜨면 성공!

---

## 비용 최적화 아키텍처

### 비개발자 설명

**비용 최적화 = 식당 운영비 줄이기**
1. **Phase 1 (MVP)**: 작은 카페 → 무료 재료만 씀 (Free tier)
2. **Phase 2 (Growth)**: 중형 식당 → 필요한 것만 구매 (Smart scaling)
3. **Phase 3 (Scale)**: 프랜차이즈 → 대량 할인 협상

---

### Phase 1 (MVP): FREE Tier 최대화

**전략**: 모든 서비스를 무료 tier로!

| 서비스 | 무료 tier 한계 | 우리 사용량 (예상) |
|-------|---------------|------------------|
| Vercel | 100GB 대역폭 | 10GB |
| Supabase | 50,000 MAU, 500MB DB | 100 MAU, 50MB |
| Sentry | 5,000 이벤트/월 | 1,000 이벤트 |
| Upstash Redis | 10,000 commands/일 | 0 (캐싱 안 함) |

**예상 비용**: ₩10,000 - 30,000/월 (OpenAI만)

**비용 절약 팁**:
1. **OpenAI API 비용 줄이기**:
   - GPT-4 대신 GPT-4-turbo (50% 저렴)
   - 프롬프트 길이 최적화 (토큰 수 줄이기)
2. **Supabase DB 용량 관리**:
   - 생성 기록 90일 후 자동 삭제
3. **Vercel 대역폭 관리**:
   - 이미지 최적화 (WebP, 압축)

**비개발자 설명**:
무료 쿠폰을 최대한 활용해요! AI만 사용한 만큼 돈 내면 돼요.

---

### Phase 2 (Growth): Smart Scaling

**전략**: 필요한 것만 유료로 전환

| 서비스 | 언제 유료 전환? | 비용 |
|-------|---------------|------|
| Supabase Pro | 사용자 50,000 초과 시 | ₩33,000/월 |
| Vercel Pro | 대역폭 100GB 초과 시 | ₩26,000/월 |
| Twitter API | 트위터 연동 필수 시 | ₩130,000/월 |

**Auto-scaling 활용**:
- Vercel Serverless Functions: 사용량 기반 과금 (필요할 때만)

**예상 비용**: ₩110,000 - 210,000/월

**비용 절약 팁**:
1. **Read Replica 활용**:
   - 읽기 전용 쿼리 → Read Replica (저렴)
   - 쓰기 쿼리 → Primary DB
2. **CDN 캐싱**:
   - 자주 조회되는 데이터 → Edge 캐싱 (무료)

**비개발자 설명**:
손님 늘어나면 직원(서버) 추가해요! 손님 없으면 직원 줄여서 비용 절약!

---

### Phase 3 (Scale): Optimize Spend

**전략**: 대량 할인 협상 + 자체 호스팅 검토

| 항목 | 최적화 방법 | 절감 효과 |
|-----|-----------|----------|
| OpenAI API | 월 $500 이상 사용 시 할인 협상 | 20-30% 절감 |
| Supabase | 연간 계약 (10% 할인) | ₩40,000 절감/년 |
| Vercel | Enterprise 플랜 협상 | 커스텀 |

**자체 호스팅 검토**:
- Supabase Self-hosted (Docker) → AWS EC2
- 비용: ₩50,000/월 (AWS t3.medium)
- 절감: ₩180,000/년 (연 ₩230,000 → ₩50,000)

**예상 비용**: ₩300,000+/월 → 최적화 후 ₩200,000/월

**비개발자 설명**:
프랜차이즈로 커지면 "도매가"로 협상해요! 자체 주방(Self-hosted) 고려도!

---

### Cost Monitoring (비용 모니터링)

**Billing Alerts 설정**:
- Vercel: 월 $50 초과 시 알림
- Supabase: DB 용량 400MB 초과 시 알림
- OpenAI: 월 $100 초과 시 알림

**Cost Attribution**:
- 사용자별 API 사용량 추적
- "무료 사용자"와 "유료 사용자" 구분

**비개발자 설명**:
"신용카드 알림"이에요! 예산 초과하면 즉시 알려줘요.

---

## 개발 환경 아키텍처

### Prerequisites (필수 요구사항)

```bash
# Node.js
node >= 18.17.0

# 패키지 매니저
pnpm (권장)

# 버전 관리
git

# 데이터베이스 관리
PostgreSQL (로컬 테스트용, 선택사항)
```

### Repository 구조

```
creator-ai/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # 인증 관련 페이지
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── (dashboard)/       # 메인 대시보드
│   │   │   ├── profiles/
│   │   │   ├── write/
│   │   │   └── result/
│   │   └── api/               # API Routes
│   │       ├── auth/
│   │       ├── profiles/
│   │       ├── references/
│   │       ├── generate/
│   │       └── sns/
│   ├── components/            # React 컴포넌트
│   │   ├── ui/                # shadcn/ui 컴포넌트
│   │   └── features/          # 기능별 컴포넌트
│   ├── lib/                   # 유틸리티
│   │   ├── supabase/          # Supabase 클라이언트
│   │   ├── langchain/         # AI 로직
│   │   └── sns/               # SNS API 연동
│   ├── store/                 # Zustand 스토어
│   └── types/                 # TypeScript 타입
├── prisma/
│   └── schema.prisma          # DB 스키마
├── public/
├── .env.local                 # 환경 변수
├── next.config.js
├── tailwind.config.js
└── package.json
```

### Environment Variables (환경 변수)

```bash
# .env.local (로컬 개발용)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_local_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_local_service_role_key
OPENAI_API_KEY=sk-xxx
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/creator_ai
```

### Installation Steps (설치 가이드)

```bash
# 1. Repository 클론
git clone https://github.com/your-org/creator-ai.git
cd creator-ai

# 2. 의존성 설치
pnpm install

# 3. Supabase 로컬 시작 (선택사항)
npx supabase start

# 4. Prisma 마이그레이션
npx prisma migrate dev

# 5. shadcn/ui 초기화
npx shadcn-ui@latest init

# 6. 개발 서버 시작
pnpm dev
```

**브라우저에서 열기**: http://localhost:3000

### Development Workflow (개발 워크플로우)

#### Branch Strategy (Git 브랜치 전략)

```
main (프로덕션)
  └── dev (개발)
       ├── feature/profile-management
       ├── feature/ai-generation
       └── bugfix/login-issue
```

**규칙**:
1. `main` → 프로덕션 (절대 직접 커밋 금지)
2. `dev` → 개발 (기능 완성 후 merge)
3. `feature/*` → 새 기능 개발
4. `bugfix/*` → 버그 수정

#### Code Quality Tools

**ESLint**: 코드 스타일 검사
```bash
pnpm lint
```

**Prettier**: 코드 포맷팅
```bash
pnpm format
```

**TypeScript**: 타입 체크
```bash
pnpm type-check
```

#### Testing Workflow

```bash
# 단위 테스트 (Jest)
pnpm test

# E2E 테스트 (Playwright, 향후)
pnpm test:e2e
```

**비개발자 설명**:
개발 환경은 "요리사의 개인 주방"이에요! 실제 식당(프로덕션) 오픈 전에 레시피를 테스트하는 곳입니다.

---

## 플랫폼별 아키텍처

### 웹 애플리케이션

**Framework**: Next.js 15 (App Router)

**특징**:
- 반응형 디자인 (모바일/태블릿/데스크톱)
- PWA 지원 (Progressive Web App, 향후)
- SEO 최적화 (크리에이터 서비스 중요)

**플랫폼별 기능**:
- 데스크톱: 멀티 프로필 동시 편집 (Split View)
- 모바일: 간편 입력 (음성 인식, 향후)

**비개발자 설명**:
웹 앱은 "노트북으로도 보고, 핸드폰으로도 보는" 화면이에요!

---

### 모바일 앱 (향후)

**Framework**: React Native (또는 Next.js PWA)

**네이티브 기능**:
- 푸시 알림 (생성 완료 시)
- 카메라 연동 (인스타그램 이미지 직접 촬영)
- 오프라인 모드 (작성 중 글 로컬 저장)

**비개발자 설명**:
모바일 앱은 "앱스토어에서 다운로드" 받는 거예요! 웹보다 더 빠르고 편해요.

---

## 다이어그램 및 시각화

### 전체 시스템 구성도

```
┌─────────────────────────────────────────────────────────────┐
│                       사용자 (크리에이터)                      │
│                    (브라우저 / 모바일 앱)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Vercel Edge Network                        │
│                   (전 세계 CDN 배포)                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              Next.js Frontend (App Router)                   │
│    - 프로필 관리, 레퍼런스 등록, 글쓰기, 에디터                │
│    - shadcn/ui + Tailwind CSS                                │
│    - Zustand (State Management)                              │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
      ┌─────────────┐  ┌──────────┐  ┌──────────────┐
      │ Supabase    │  │ LangChain│  │ SNS APIs     │
      │ BaaS        │  │ + OpenAI │  │ (인스타/트위터)│
      └─────────────┘  └──────────┘  └──────────────┘
            │
            ├── PostgreSQL (데이터 저장)
            ├── pgvector (벡터 검색)
            ├── Auth (인증)
            └── Storage (파일 저장, 향후)
```

---

### 주요 데이터 흐름 다이어그램

#### Flow 1: 사용자 회원가입

```mermaid
graph TD
    A[사용자: 회원가입 클릭] --> B[Next.js: 이메일/비밀번호 입력]
    B --> C[Supabase Auth: 계정 생성]
    C --> D[Supabase: 이메일 인증 메일 발송]
    D --> E[사용자: 메일 확인 → 링크 클릭]
    E --> F[Supabase: 계정 활성화]
    F --> G[Next.js: 자동 로그인 → 프로필 목록]
```

#### Flow 2: AI 글 생성

```mermaid
graph TD
    A[사용자: 글감 입력] --> B[Next.js: 프로필 선택]
    B --> C[Supabase: 뇌/손 레퍼런스 조회]
    C --> D[pgvector: 유사 레퍼런스 검색]
    D --> E[LangChain: 프롬프트 조합]
    E --> F[OpenAI GPT-4: 플랫폼별 글 생성]
    F --> G[Next.js: 미리보기 표시]
    G --> H[사용자: 승인 → SNS 포스팅]
```

---

## 문서 일관성 확인

### PRD 요구사항 반영

✅ **서비스 유형**: 웹 + 모바일 앱 (Next.js 반응형)
✅ **플랫폼**: 인스타/트위터/블로그/링크드인/브런치 (11개, Mixpost 기반)
✅ **핵심 기능**:
- 프로필 관리 ✅
- 뇌/손 레퍼런스 등록 ✅ (pgvector)
- AI 글 생성 ✅ (LangChain + GPT-4)
- 다국어 ✅ (한글/영어, next-intl)
- SNS 연동 ✅ (Instagram/Twitter/LinkedIn API)

### UX Design 반영

✅ **User Flows → Data Flows**:
- 로그인 → Supabase Auth
- 프로필 생성 → PostgreSQL `profiles` 테이블
- 레퍼런스 등록 → pgvector 임베딩
- 글 생성 → LangChain + GPT-4
- SNS 포스팅 → SNS API

### TRD 기술 스택 100% 일치

✅ **Frontend**: Next.js 15 + shadcn/ui + Tailwind CSS
✅ **Backend**: Supabase (BaaS)
✅ **AI**: LangChain + OpenAI GPT-4
✅ **Database**: PostgreSQL + pgvector
✅ **Hosting**: Vercel
✅ **State**: Zustand
✅ **ORM**: Prisma

---

## 참고 자료 (Sources)

**유사 서비스 아키텍처:**
- [Building a RAG-powered content generation platform](https://nebius.com/blog/posts/building-a-rag-powered-content-generation-platform)
- [Social Media Management Tech Stack 2025](https://sproutsocial.com/insights/social-media-technology/)
- [How to Build an AI Assistant Backend](https://blog.back4app.com/ai-assistant-backend/)
- [AI Content Generation Platforms 2025](https://reelmind.ai/blog/ai-content-generation-platforms-2025-the-future-of-creation)

**오픈소스 기반:**
- [Mixpost GitHub](https://github.com/inovector/mixpost)
- [Mixpost Deployment on Railway](https://railway.com/deploy/mixpost)
- [Postiz GitHub](https://github.com/gitroomhq/postiz-app)

**기술 스택 트렌드:**
- [Backend Stack 2025](https://dev.to/rutvikmakvana4/backend-stack-2025-3nmh)
- [Node.js Development Trends 2025](https://solguruz.com/blog/nodejs-development-trends/)

---

**문서 버전:** 1.0
**최종 수정:** 2025-12-29
