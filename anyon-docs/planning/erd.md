# Creator AI - Entity Relationship Diagram (ERD)

**작성일**: 2025-12-29
**기반 문서**: PRD, UX Design, UI Design Guide, TRD, Architecture

---

## 메타데이터

```yaml
project_name: Creator AI
database_type: PostgreSQL (via Supabase)
tables_count: 8
orm_tool: Prisma
migration_tool: Prisma Migrate
vector_support: pgvector (임베딩 저장)
```

---

## 문서 개요

이 문서는 **Creator AI**의 데이터베이스 스키마를 상세히 정의합니다.

**참조 정보:**
- **서비스 유형**: AI 기반 멀티 플랫폼 글쓰기 도구
- **데이터베이스**: PostgreSQL (Supabase)
- **테이블 수**: 8개
- **특징**: 뇌/손 레퍼런스 분리, 벡터 임베딩 지원

---

## 유사 서비스 ERD 분석

### 조사한 플랫폼 및 패턴

웹 검색을 통해 유사 서비스들의 데이터베이스 설계를 조사했습니다:

#### 1. AI Content Generation Platforms

**주요 패턴:**
- **사용자 관리**: users 테이블 (인증 정보)
- **컨텐츠 저장**: content/posts 테이블 (생성된 결과물)
- **템플릿 관리**: templates 테이블 (재사용 가능한 프롬프트)
- **생성 기록**: generation_history 테이블 (AI 호출 추적)

**참고 자료:**
- [AI Schema Generator: Best AI for Database Design & Management 2025](https://www.index.dev/blog/ai-tools-for-database-schema-generation-optimization)
- [AI Database Schema Generator | Workik](https://workik.com/ai-powered-database-schema-generator)

#### 2. Social Media Management Tools

**주요 패턴:**
- **사용자 엔티티**: Users (프로필, 인증)
- **소셜 계정 연동**: Connected Accounts (OAuth 토큰)
- **포스트 관리**: Posts (내용, 플랫폼, 상태)
- **스케줄링**: Scheduled Posts (예약 포스팅)
- **관계**: Users → Posts (1:N), Users → Connected Accounts (1:N)

**참고 자료:**
- [Social Networking Site ERD | Creately](https://creately.com/diagram/example/ib6aga2l1/social-networking-site-erd)
- [Social Media Platform ERD | Gleek](https://www.gleek.io/templates/social-media-erd)
- [Entity-Relationship Diagram for Social Application](https://www.linkedin.com/pulse/entity-relationship-diagram-erd-social-application-ijaz-khan-8udwf)

#### 3. Multi-Platform Content Creator Apps

**주요 패턴:**
- **프로필 우선순위**: Platform Priorities (어느 플랫폼에 집중할지)
- **컨텐츠 동기화**: Content Sync (여러 플랫폼에 동시 배포)
- **청중 관리**: Audience Management (플랫폼별 팔로워)
- **크로스 플랫폼 분석**: Analytics (플랫폼별 성과)

**참고 자료:**
- [Multi-Platform Content Creation Research | ACM](https://dl.acm.org/doi/10.1145/3544548.3581106)
- [Best Database App Builders 2025 | Baserow](https://baserow.io/blog/best-database-app-builders)

#### 4. AI Writing Assistants

**주요 패턴:**
- **스타일 레퍼런스**: Style References (사용자 글쓰기 스타일 학습)
- **벡터 임베딩**: Embeddings (유사도 검색)
- **프롬프트 템플릿**: Prompt Templates (재사용 가능)
- **생성 파라미터**: Generation Parameters (온도, 길이 등)

**참고 자료:**
- [AI Database Schema Generator | Back4App](https://blog.back4app.com/database-schema-ai/)
- [Schema AI | Backendless](https://backendless.com/introducing-schema-ai-revolutionizing-database-design-with-ai-powered-simplicity/)

### 우리 프로젝트에 적용할 패턴

위 조사를 바탕으로 **Creator AI**에 적용할 핵심 패턴:

1. ✅ **뇌/손 레퍼런스 분리** - 지식(Brain)과 스타일(Hand)을 독립적으로 관리
2. ✅ **pgvector 임베딩** - OpenAI 임베딩으로 유사도 검색
3. ✅ **프로필 시스템** - 여러 페르소나 관리
4. ✅ **SNS 계정 연동** - OAuth 토큰 암호화 저장
5. ✅ **생성 기록 추적** - AI 호출 및 결과물 저장
6. ✅ **플랫폼별 최적화** - 각 SNS 특성에 맞는 컨텐츠

---

## 데이터베이스 설계 원칙

Creator AI의 데이터베이스 설계는 다음 5가지 원칙을 따릅니다:

### 1. 정규화 (Normalization)
- **목적**: 데이터 중복 최소화
- **적용**: 프로필과 레퍼런스를 별도 테이블로 분리
- **예시**: `profiles` ↔ `brain_references` (1:N 관계)

### 2. 성능 최적화 (Performance)
- **목적**: 빠른 쿼리 응답 (< 100ms)
- **적용**: 자주 조회되는 필드에 인덱스 생성
- **예시**: `profiles.user_id`, `generated_posts.created_at DESC`

### 3. 확장성 (Scalability)
- **목적**: PRD의 목표 사용자 수 지원 (Year 1: 0-1,000명, Year 3: 1,000-10,000명)
- **적용**: UUID 사용, pgvector로 대량 임베딩 검색
- **예시**: `id uuid PRIMARY KEY`

### 4. 데이터 무결성 (Data Integrity)
- **목적**: 잘못된 데이터 방지
- **적용**: Foreign Key 제약, NOT NULL 제약
- **예시**: `brain_references.profile_id REFERENCES profiles(id) ON DELETE CASCADE`

### 5. 보안 (Security)
- **목적**: 민감한 데이터 보호
- **적용**: 비밀번호 해싱(Supabase Auth), OAuth 토큰 암호화
- **예시**: `sns_accounts.access_token` (AES-256 암호화)

---

## ERD 다이어그램

### 전체 ERD 개요

```mermaid
erDiagram
    users ||--o{ profiles : "creates"
    users ||--o{ generated_posts : "generates"
    users ||--o{ sns_accounts : "connects"

    profiles ||--o{ brain_references : "has brain refs"
    profiles ||--o{ hand_references : "has hand refs"
    profiles ||--o{ generated_posts : "uses for generation"

    generated_posts }o--|| platforms : "targets"
    sns_accounts }o--|| platforms : "connects to"

    users {
        uuid id PK
        string email UK
        timestamp created_at
        timestamp updated_at
    }

    profiles {
        uuid id PK
        uuid user_id FK
        string name
        timestamp created_at
        timestamp updated_at
    }

    brain_references {
        uuid id PK
        uuid profile_id FK
        string label
        text content
        vector_1536 embedding
        timestamp created_at
    }

    hand_references {
        uuid id PK
        uuid profile_id FK
        string label
        text content
        vector_1536 embedding
        timestamp created_at
    }

    generated_posts {
        uuid id PK
        uuid user_id FK
        uuid profile_id FK
        text topic
        string platform
        text content
        jsonb metadata
        boolean posted
        timestamp created_at
    }

    sns_accounts {
        uuid id PK
        uuid user_id FK
        string platform
        string account_id
        text access_token
        text refresh_token
        timestamp expires_at
        timestamp created_at
    }

    platforms {
        string name PK
        string display_name
        integer char_limit
        boolean hashtag_support
    }

    api_usage_logs {
        uuid id PK
        uuid user_id FK
        string api_type
        integer tokens_used
        decimal cost
        timestamp created_at
    }
```

---

## 테이블 상세 정의

### 1. users (사용자)

**Purpose**: Creator AI 사용자 계정 정보

**비개발자 설명**:
회원가입한 사람들의 정보를 저장하는 "회원 명부"예요. 이메일, 가입일 같은 기본 정보가 들어갑니다.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 고유 사용자 ID (Supabase Auth 연동) |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 이메일 주소 (로그인용) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 가입일 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 마지막 수정일 |

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE INDEX on `email`
- INDEX on `created_at DESC` (최근 가입자 조회)

**Constraints:**
- UNIQUE `email` (중복 이메일 방지)
- CHECK `email` ~ email regex (이메일 형식 검증)

**Sample Data:**
| id | email | created_at |
|----|-------|------------|
| 550e8400-e29b-41d4-a716-446655440000 | user1@example.com | 2025-01-15 10:30:00 |
| 6ba7b810-9dad-11d1-80b4-00c04fd430c8 | creator@gmail.com | 2025-01-16 14:20:00 |

**비개발자 설명**:
"도서관 회원증"이에요. 각 사용자마다 고유 번호(id)가 있고, 이메일로 로그인해요.

---

### 2. profiles (프로필)

**Purpose**: 사용자가 만드는 여러 페르소나 (예: "일상 계정", "전문가 계정")

**비개발자 설명**:
한 사람이 "일상용", "전문가용" 같은 여러 캐릭터를 만들 수 있어요. 각 캐릭터마다 다른 스타일로 글을 써요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 프로필 고유 ID |
| user_id | UUID | FOREIGN KEY, NOT NULL | 사용자 ID (users.id) |
| name | VARCHAR(100) | NOT NULL | 프로필 이름 (예: "일상 계정") |
| description | TEXT | NULLABLE | 프로필 설명 (선택사항) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 생성일 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 수정일 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `user_id` (특정 사용자의 프로필 목록 조회)
- INDEX on `created_at DESC` (최근 생성 순)

**Constraints:**
- FOREIGN KEY `user_id` REFERENCES `users(id)` ON DELETE CASCADE
- CHECK `LENGTH(name) >= 1 AND LENGTH(name) <= 100`

**Sample Data:**
| id | user_id | name | description | created_at |
|----|---------|------|-------------|------------|
| a1b2c3... | 550e8400... | 일상 계정 | 친근하고 밝은 톤 | 2025-01-15 11:00:00 |
| d4e5f6... | 550e8400... | 전문가 계정 | 전문적이고 신뢰감 있는 톤 | 2025-01-16 09:30:00 |

**비개발자 설명**:
"역할놀이 캐릭터"예요. 철수는 "친근한 철수"와 "전문가 철수" 두 캐릭터를 만들 수 있어요.

---

### 3. brain_references (뇌 레퍼런스 - 지식/내용)

**Purpose**: 글의 내용, 지식, 주제를 학습하기 위한 레퍼런스

**비개발자 설명**:
"무슨 이야기를 할지" 배우는 교재예요. 카페, 창업, 기술 같은 주제별로 여러 글을 저장해두면 AI가 학습해요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 레퍼런스 고유 ID |
| profile_id | UUID | FOREIGN KEY, NOT NULL | 프로필 ID (profiles.id) |
| label | VARCHAR(100) | NOT NULL | 레퍼런스 이름 (예: "내 글", "A 인플루언서") |
| content | TEXT | NOT NULL | 원본 텍스트 (학습할 내용) |
| embedding | VECTOR(1536) | NOT NULL | OpenAI 임베딩 벡터 (유사도 검색용) |
| metadata | JSONB | NULLABLE | 추가 정보 (출처, 카테고리 등) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 등록일 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `profile_id` (프로필별 레퍼런스 조회)
- **VECTOR INDEX** on `embedding` USING ivfflat (vector_cosine_ops) (유사도 검색)
- INDEX on `created_at DESC`

**Constraints:**
- FOREIGN KEY `profile_id` REFERENCES `profiles(id)` ON DELETE CASCADE
- CHECK `LENGTH(content) >= 50` (최소 50자 이상)

**Sample Data:**
| id | profile_id | label | content | embedding | created_at |
|----|------------|-------|---------|-----------|------------|
| e1f2... | a1b2c3... | 내 글 | 오늘 카페에서 작업하면서... | [0.123, -0.456, ...] | 2025-01-15 12:00:00 |
| g3h4... | a1b2c3... | A 인플루언서 | 창업 초기에는 완벽한 제품보다... | [0.789, -0.234, ...] | 2025-01-16 10:00:00 |

**비개발자 설명**:
"참고 도서"예요. AI가 "어떤 내용을 쓸지" 배우는 자료입니다. 벡터(embedding)는 "책의 특징을 숫자로 표현한 것"이에요.

---

### 4. hand_references (손 레퍼런스 - 말투/스타일)

**Purpose**: 글의 말투, 어투, 표현 스타일을 학습하기 위한 레퍼런스

**비개발자 설명**:
"어떻게 말할지" 배우는 교재예요. "~해요", "~합니다", 이모지 사용 같은 스타일을 학습해요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 레퍼런스 고유 ID |
| profile_id | UUID | FOREIGN KEY, NOT NULL | 프로필 ID (profiles.id) |
| label | VARCHAR(100) | NOT NULL | 레퍼런스 이름 (예: "내 글", "B 인플루언서") |
| content | TEXT | NOT NULL | 원본 텍스트 (학습할 스타일) |
| embedding | VECTOR(1536) | NOT NULL | OpenAI 임베딩 벡터 (유사도 검색용) |
| metadata | JSONB | NULLABLE | 추가 정보 (어조, 이모지 빈도 등) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 등록일 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `profile_id` (프로필별 레퍼런스 조회)
- **VECTOR INDEX** on `embedding` USING ivfflat (vector_cosine_ops) (유사도 검색)
- INDEX on `created_at DESC`

**Constraints:**
- FOREIGN KEY `profile_id` REFERENCES `profiles(id)` ON DELETE CASCADE
- CHECK `LENGTH(content) >= 50` (최소 50자 이상)

**Sample Data:**
| id | profile_id | label | content | embedding | created_at |
|----|------------|-------|---------|-----------|------------|
| i5j6... | a1b2c3... | 내 글 | 오늘도 열심히 달렸어요! 화이팅 넘치는... | [0.321, -0.654, ...] | 2025-01-15 13:00:00 |
| k7l8... | d4e5f6... | 전문가 톤 | 본 연구에서는 다음과 같은 결과를... | [0.111, -0.222, ...] | 2025-01-16 11:00:00 |

**비개발자 설명**:
"말투 연습장"이에요. "친근하게 말하기", "전문적으로 말하기" 같은 스타일을 AI가 따라해요.

---

### 5. generated_posts (생성된 글)

**Purpose**: AI가 생성한 글의 기록 및 보관

**비개발자 설명**:
AI가 만든 글들을 저장하는 "작품 보관함"이에요. 나중에 다시 보거나 수정할 수 있어요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 생성 글 고유 ID |
| user_id | UUID | FOREIGN KEY, NOT NULL | 사용자 ID (users.id) |
| profile_id | UUID | FOREIGN KEY, NOT NULL | 사용한 프로필 ID (profiles.id) |
| topic | TEXT | NOT NULL | 글감 (사용자 입력) |
| platform | VARCHAR(50) | NOT NULL | 타겟 플랫폼 (instagram, twitter, blog...) |
| language | VARCHAR(10) | NOT NULL, DEFAULT 'ko' | 언어 (ko, en) |
| content | TEXT | NOT NULL | 생성된 글 내용 |
| metadata | JSONB | NULLABLE | 추가 정보 (해시태그, 글자 수, 생성 파라미터 등) |
| posted | BOOLEAN | NOT NULL, DEFAULT FALSE | 포스팅 완료 여부 |
| posted_at | TIMESTAMP | NULLABLE | 실제 포스팅한 시간 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 생성일 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `user_id` (사용자별 생성 기록 조회)
- INDEX on `profile_id` (프로필별 사용 내역)
- INDEX on `platform` (플랫폼별 통계)
- INDEX on `created_at DESC` (최근 생성 순)
- INDEX on `posted` (포스팅 여부 필터링)

**Constraints:**
- FOREIGN KEY `user_id` REFERENCES `users(id)` ON DELETE CASCADE
- FOREIGN KEY `profile_id` REFERENCES `profiles(id)` ON DELETE SET NULL
- CHECK `platform` IN ('instagram', 'twitter', 'blog', 'linkedin', 'brunch', 'medium', 'reddit')
- CHECK `language` IN ('ko', 'en')

**Sample Data:**
| id | user_id | profile_id | topic | platform | content | posted | created_at |
|----|---------|------------|-------|----------|---------|--------|------------|
| m9n0... | 550e8400... | a1b2c3... | 카페에서 일한 이야기 | instagram | 오늘 카페에서 작업하는 시간이... | true | 2025-01-17 15:00:00 |
| o1p2... | 550e8400... | a1b2c3... | 카페에서 일한 이야기 | twitter | 카페에서 혼자 일하는 시간 = 최고... | true | 2025-01-17 15:00:00 |

**비개발자 설명**:
"일기장"이에요. AI가 만든 글들을 날짜별로 저장하고, 어떤 플랫폼에 올렸는지 기록해요.

---

### 6. sns_accounts (SNS 계정 연동)

**Purpose**: 사용자가 연동한 소셜 미디어 계정 정보 및 OAuth 토큰

**비개발자 설명**:
인스타그램, 트위터 같은 SNS 계정을 연결하는 "계정 연동 목록"이에요. 자동 포스팅하려면 필요해요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 연동 계정 고유 ID |
| user_id | UUID | FOREIGN KEY, NOT NULL | 사용자 ID (users.id) |
| platform | VARCHAR(50) | NOT NULL | 플랫폼 (instagram, twitter...) |
| account_id | VARCHAR(255) | NOT NULL | SNS 계정 ID (예: @username) |
| account_name | VARCHAR(255) | NULLABLE | SNS 계정 이름 (표시용) |
| access_token | TEXT | NOT NULL | OAuth Access Token (AES-256 암호화) |
| refresh_token | TEXT | NULLABLE | OAuth Refresh Token (AES-256 암호화) |
| expires_at | TIMESTAMP | NULLABLE | 토큰 만료 시간 |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | 연동 활성 상태 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 연동일 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 마지막 수정일 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `user_id` (사용자별 연동 계정 목록)
- UNIQUE INDEX on `(user_id, platform, account_id)` (중복 연동 방지)
- INDEX on `expires_at` (만료 임박 토큰 조회)

**Constraints:**
- FOREIGN KEY `user_id` REFERENCES `users(id)` ON DELETE CASCADE
- CHECK `platform` IN ('instagram', 'twitter', 'linkedin', 'facebook', 'tiktok', 'youtube')
- UNIQUE `(user_id, platform, account_id)` (같은 계정 중복 연동 방지)

**Sample Data:**
| id | user_id | platform | account_id | access_token | expires_at | created_at |
|----|---------|----------|------------|--------------|------------|------------|
| q3r4... | 550e8400... | instagram | @myinstagram | [ENCRYPTED] | 2025-03-15 00:00:00 | 2025-01-15 16:00:00 |
| s5t6... | 550e8400... | twitter | @mytwitter | [ENCRYPTED] | 2025-02-15 00:00:00 | 2025-01-16 17:00:00 |

**비개발자 설명**:
"SNS 연결 리모컨"이에요. 인스타그램, 트위터에 자동으로 글 올리려면 "열쇠(토큰)"가 필요한데, 여기 저장해요.

---

### 7. platforms (플랫폼 메타데이터)

**Purpose**: 지원하는 SNS 플랫폼의 특성 정보 (글자 수 제한, 해시태그 지원 등)

**비개발자 설명**:
각 SNS의 "규칙집"이에요. 트위터는 280자 제한, 인스타는 해시태그 지원 같은 정보를 저장해요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| name | VARCHAR(50) | PRIMARY KEY | 플랫폼 이름 (instagram, twitter...) |
| display_name | VARCHAR(100) | NOT NULL | 표시 이름 (예: "인스타그램", "트위터 / X") |
| char_limit | INTEGER | NULLABLE | 글자 수 제한 (NULL = 무제한) |
| hashtag_support | BOOLEAN | NOT NULL, DEFAULT TRUE | 해시태그 지원 여부 |
| emoji_support | BOOLEAN | NOT NULL, DEFAULT TRUE | 이모지 지원 여부 |
| api_available | BOOLEAN | NOT NULL, DEFAULT FALSE | API 자동 포스팅 가능 여부 |
| guidelines | TEXT | NULLABLE | 플랫폼별 가이드라인 (AI 생성 시 참고) |

**Indexes:**
- PRIMARY KEY on `name`
- INDEX on `api_available` (API 가능 플랫폼 필터링)

**Constraints:**
- CHECK `char_limit` IS NULL OR `char_limit` > 0

**Sample Data:**
| name | display_name | char_limit | hashtag_support | api_available | guidelines |
|------|--------------|------------|-----------------|---------------|------------|
| instagram | 인스타그램 | 2200 | true | true | 해시태그 중심, 감성적, 짧은 문장 |
| twitter | 트위터 / X | 280 | true | true | 간결, 핵심만, 스레드 가능 |
| blog | 블로그 | NULL | true | false | 긴 호흡, 구조화, 서론-본론-결론 |
| linkedin | 링크드인 | 3000 | true | true | 전문적 톤, 인사이트 중심 |
| brunch | 브런치 | NULL | true | false | 서사적, 스토리텔링 |

**비개발자 설명**:
"SNS 설명서"예요. 각 플랫폼의 특징을 정리해서 AI가 그에 맞게 글을 써요.

---

### 8. api_usage_logs (API 사용량 기록)

**Purpose**: OpenAI API 사용량 추적 및 비용 계산

**비개발자 설명**:
AI를 사용할 때마다 "요금 청구서"를 기록해요. 나중에 얼마나 썼는지 확인할 수 있어요.

**Columns:**

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | 로그 고유 ID |
| user_id | UUID | FOREIGN KEY, NOT NULL | 사용자 ID (users.id) |
| api_type | VARCHAR(50) | NOT NULL | API 타입 (openai_embedding, openai_generation) |
| model | VARCHAR(100) | NOT NULL | 사용한 모델 (gpt-4, text-embedding-3-small) |
| tokens_used | INTEGER | NOT NULL | 사용한 토큰 수 |
| cost | DECIMAL(10, 6) | NOT NULL | 예상 비용 (USD) |
| metadata | JSONB | NULLABLE | 추가 정보 (프로필 ID, 플랫폼 등) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 호출 시간 |

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `user_id` (사용자별 사용량 조회)
- INDEX on `created_at DESC` (최근 사용 내역)
- INDEX on `api_type` (API 타입별 통계)

**Constraints:**
- FOREIGN KEY `user_id` REFERENCES `users(id)` ON DELETE CASCADE
- CHECK `tokens_used` > 0
- CHECK `cost` >= 0

**Sample Data:**
| id | user_id | api_type | model | tokens_used | cost | created_at |
|----|---------|----------|-------|-------------|------|------------|
| u7v8... | 550e8400... | openai_embedding | text-embedding-3-small | 150 | 0.000003 | 2025-01-15 12:05:00 |
| w9x0... | 550e8400... | openai_generation | gpt-4 | 1200 | 0.072 | 2025-01-17 15:01:00 |

**비개발자 설명**:
"전기 요금 미터기"예요. AI를 쓸 때마다 얼마나 썼는지 기록해서 나중에 청구서를 볼 수 있어요.

---

## 테이블 관계 (Relationships)

### 관계 다이어그램 요약

```
users (1) ──→ (N) profiles
users (1) ──→ (N) generated_posts
users (1) ──→ (N) sns_accounts
users (1) ──→ (N) api_usage_logs

profiles (1) ──→ (N) brain_references
profiles (1) ──→ (N) hand_references
profiles (1) ──→ (N) generated_posts

generated_posts (N) ──→ (1) platforms (참조)
sns_accounts (N) ──→ (1) platforms (참조)
```

### 관계 1: users → profiles (One-to-Many)

**관계 타입**: 1:N (한 사용자가 여러 프로필 소유)

**설명**:
한 사용자는 여러 프로필을 만들 수 있어요. 예: "일상 계정", "전문가 계정", "영어 계정"

**구현 방법**:
```sql
ALTER TABLE profiles
ADD CONSTRAINT fk_profiles_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (사용자 삭제 시 모든 프로필 자동 삭제)

**비개발자 설명**:
철수가 회원탈퇴하면, 철수가 만든 모든 프로필도 같이 사라져요.

**쿼리 예시**:
```sql
-- 특정 사용자의 모든 프로필 조회
SELECT * FROM profiles
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC;
```

---

### 관계 2: profiles → brain_references (One-to-Many)

**관계 타입**: 1:N (한 프로필이 여러 뇌 레퍼런스 소유)

**설명**:
한 프로필은 여러 뇌 레퍼런스를 등록할 수 있어요. "내 글", "A 인플루언서", "B 전문가" 등 여러 개 추가 가능.

**구현 방법**:
```sql
ALTER TABLE brain_references
ADD CONSTRAINT fk_brain_references_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (프로필 삭제 시 모든 뇌 레퍼런스 자동 삭제)

**비개발자 설명**:
"일상 계정" 프로필을 삭제하면, 거기 등록했던 모든 뇌 레퍼런스도 같이 사라져요.

**쿼리 예시**:
```sql
-- 특정 프로필의 뇌 레퍼런스 + 유사도 검색
SELECT * FROM brain_references
WHERE profile_id = 'a1b2c3...'
ORDER BY embedding <=> '[0.123, -0.456, ...]'::vector
LIMIT 3;
-- <=> : pgvector의 코사인 거리 연산자
```

---

### 관계 3: profiles → hand_references (One-to-Many)

**관계 타입**: 1:N (한 프로필이 여러 손 레퍼런스 소유)

**설명**:
한 프로필은 여러 손 레퍼런스를 등록할 수 있어요. "내 글", "C 인플루언서" 등 여러 스타일 학습 가능.

**구현 방법**:
```sql
ALTER TABLE hand_references
ADD CONSTRAINT fk_hand_references_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (프로필 삭제 시 모든 손 레퍼런스 자동 삭제)

**비개발자 설명**:
프로필을 지우면 거기 등록한 말투 샘플들도 같이 삭제돼요.

**쿼리 예시**:
```sql
-- 특정 프로필의 손 레퍼런스 + 유사도 검색
SELECT * FROM hand_references
WHERE profile_id = 'a1b2c3...'
ORDER BY embedding <=> '[0.321, -0.654, ...]'::vector
LIMIT 3;
```

---

### 관계 4: users → generated_posts (One-to-Many)

**관계 타입**: 1:N (한 사용자가 여러 글 생성)

**설명**:
한 사용자는 AI로 여러 글을 생성할 수 있어요. 생성 기록을 모두 추적합니다.

**구현 방법**:
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT fk_generated_posts_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (사용자 삭제 시 생성 기록도 삭제)

**비개발자 설명**:
철수가 탈퇴하면 철수가 만든 모든 글 기록도 사라져요.

**쿼리 예시**:
```sql
-- 특정 사용자의 최근 생성 기록 (10개)
SELECT * FROM generated_posts
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC
LIMIT 10;
```

---

### 관계 5: profiles → generated_posts (One-to-Many)

**관계 타입**: 1:N (한 프로필로 여러 글 생성)

**설명**:
한 프로필을 사용해서 여러 글을 생성할 수 있어요. "일상 계정"으로 100개 글 생성 가능.

**구현 방법**:
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT fk_generated_posts_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id)
ON DELETE SET NULL;
```

**ON DELETE 동작**: SET NULL (프로필 삭제해도 글 기록은 유지, profile_id만 NULL)

**비개발자 설명**:
프로필을 삭제해도 그 프로필로 만든 글 기록은 남아요. 단, "어떤 프로필로 만들었는지"는 알 수 없게 돼요.

**쿼리 예시**:
```sql
-- 특정 프로필의 사용 통계
SELECT platform, COUNT(*) as count
FROM generated_posts
WHERE profile_id = 'a1b2c3...'
GROUP BY platform;
```

---

### 관계 6: users → sns_accounts (One-to-Many)

**관계 타입**: 1:N (한 사용자가 여러 SNS 계정 연동)

**설명**:
한 사용자는 여러 SNS 계정을 연동할 수 있어요. 인스타 2개, 트위터 1개 등.

**구현 방법**:
```sql
ALTER TABLE sns_accounts
ADD CONSTRAINT fk_sns_accounts_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (사용자 삭제 시 연동 계정도 삭제)

**비개발자 설명**:
회원탈퇴하면 연결했던 인스타, 트위터 계정 정보도 삭제돼요.

**쿼리 예시**:
```sql
-- 특정 사용자의 연동 계정 목록
SELECT platform, account_id, is_active
FROM sns_accounts
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
AND is_active = TRUE;
```

---

### 관계 7: users → api_usage_logs (One-to-Many)

**관계 타입**: 1:N (한 사용자가 여러 API 호출)

**설명**:
한 사용자가 AI를 사용할 때마다 로그가 쌓여요.

**구현 방법**:
```sql
ALTER TABLE api_usage_logs
ADD CONSTRAINT fk_api_usage_logs_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;
```

**ON DELETE 동작**: CASCADE (사용자 삭제 시 로그도 삭제)

**비개발자 설명**:
탈퇴하면 사용 내역도 사라져요.

**쿼리 예시**:
```sql
-- 특정 사용자의 이번 달 총 비용
SELECT SUM(cost) as total_cost_usd
FROM api_usage_logs
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
AND created_at >= DATE_TRUNC('month', NOW());
```

---

### 관계 8: generated_posts ⇄ platforms (Many-to-One 참조)

**관계 타입**: N:1 참조 (여러 글이 하나의 플랫폼 참조)

**설명**:
생성된 글은 특정 플랫폼을 타겟으로 해요. `platforms` 테이블은 메타데이터 테이블이에요.

**구현 방법**:
```sql
-- Foreign Key 제약은 없음 (platforms는 고정 데이터)
-- 대신 CHECK 제약으로 유효성 검증
ALTER TABLE generated_posts
ADD CONSTRAINT check_platform_valid
CHECK (platform IN (SELECT name FROM platforms));
```

**비개발자 설명**:
글을 쓸 때 "인스타용", "트위터용" 같은 타겟을 선택하면, `platforms` 테이블에서 그 SNS의 규칙(글자 수 제한 등)을 가져와요.

**쿼리 예시**:
```sql
-- 플랫폼 정보와 함께 글 조회
SELECT gp.*, p.display_name, p.char_limit
FROM generated_posts gp
JOIN platforms p ON gp.platform = p.name
WHERE gp.user_id = '550e8400-e29b-41d4-a716-446655440000';
```

---

## 인덱스 전략

### 인덱스 설계 원칙

**인덱싱 기준**:
1. **PRIMARY KEYS** - 자동 인덱스 생성
2. **FOREIGN KEYS** - JOIN에 필수 (모든 FK에 인덱스)
3. **UNIQUE 제약** - 자동 인덱스 생성
4. **자주 조회되는 필드** - WHERE, ORDER BY에 사용
5. **벡터 검색** - pgvector의 ivfflat 인덱스

### 테이블별 인덱스

#### users
```sql
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

#### profiles
```sql
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);
```

#### brain_references
```sql
CREATE INDEX idx_brain_references_profile_id ON brain_references(profile_id);
-- pgvector 인덱스 (유사도 검색)
CREATE INDEX idx_brain_embedding ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
CREATE INDEX idx_brain_created_at ON brain_references(created_at DESC);
```

**비개발자 설명**:
pgvector 인덱스는 "책의 색인"이에요. 1만 개 레퍼런스 중에서 유사한 거 3개 찾을 때, 인덱스 없으면 1초 걸리는데 인덱스 있으면 0.1초에 끝나요!

#### hand_references
```sql
CREATE INDEX idx_hand_references_profile_id ON hand_references(profile_id);
-- pgvector 인덱스
CREATE INDEX idx_hand_embedding ON hand_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
CREATE INDEX idx_hand_created_at ON hand_references(created_at DESC);
```

#### generated_posts
```sql
CREATE INDEX idx_generated_posts_user_id ON generated_posts(user_id);
CREATE INDEX idx_generated_posts_profile_id ON generated_posts(profile_id);
CREATE INDEX idx_generated_posts_platform ON generated_posts(platform);
CREATE INDEX idx_generated_posts_created_at ON generated_posts(created_at DESC);
CREATE INDEX idx_generated_posts_posted ON generated_posts(posted);
-- 복합 인덱스 (플랫폼별 최근 포스팅)
CREATE INDEX idx_generated_posts_platform_created ON generated_posts(platform, created_at DESC);
```

#### sns_accounts
```sql
CREATE INDEX idx_sns_accounts_user_id ON sns_accounts(user_id);
CREATE UNIQUE INDEX idx_sns_accounts_unique ON sns_accounts(user_id, platform, account_id);
CREATE INDEX idx_sns_accounts_expires_at ON sns_accounts(expires_at);
```

#### api_usage_logs
```sql
CREATE INDEX idx_api_usage_logs_user_id ON api_usage_logs(user_id);
CREATE INDEX idx_api_usage_logs_created_at ON api_usage_logs(created_at DESC);
CREATE INDEX idx_api_usage_logs_api_type ON api_usage_logs(api_type);
-- 복합 인덱스 (월별 비용 계산)
CREATE INDEX idx_api_usage_logs_user_month ON api_usage_logs(user_id, created_at DESC);
```

### 인덱스 사용 예시

**쿼리 1: 프로필의 뇌 레퍼런스 유사도 검색**
```sql
-- 인덱스 사용: idx_brain_references_profile_id, idx_brain_embedding
SELECT * FROM brain_references
WHERE profile_id = 'a1b2c3...'
ORDER BY embedding <=> '[0.123, -0.456, ...]'::vector
LIMIT 3;
-- 예상 실행 시간: 50ms (인덱스 없으면 1000ms)
```

**쿼리 2: 사용자의 최근 생성 글 목록**
```sql
-- 인덱스 사용: idx_generated_posts_user_id, idx_generated_posts_created_at
SELECT * FROM generated_posts
WHERE user_id = '550e8400...'
ORDER BY created_at DESC
LIMIT 20;
-- 예상 실행 시간: 10ms
```

---

## 제약조건 (Constraints)

### 제약조건 타입별 정리

#### 1. PRIMARY KEY (모든 테이블)
```sql
-- 모든 테이블에 UUID PRIMARY KEY
id UUID PRIMARY KEY DEFAULT uuid_generate_v4()
```

**비개발자 설명**:
"주민등록번호"예요. 각 레코드마다 고유한 번호가 있어야 해요.

---

#### 2. FOREIGN KEY

**users → profiles**
```sql
ALTER TABLE profiles
ADD CONSTRAINT fk_profiles_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
```

**users → generated_posts**
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT fk_generated_posts_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
```

**profiles → generated_posts**
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT fk_generated_posts_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE SET NULL;
```

**profiles → brain_references**
```sql
ALTER TABLE brain_references
ADD CONSTRAINT fk_brain_references_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE;
```

**profiles → hand_references**
```sql
ALTER TABLE hand_references
ADD CONSTRAINT fk_hand_references_profile
FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE;
```

**users → sns_accounts**
```sql
ALTER TABLE sns_accounts
ADD CONSTRAINT fk_sns_accounts_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
```

**users → api_usage_logs**
```sql
ALTER TABLE api_usage_logs
ADD CONSTRAINT fk_api_usage_logs_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
```

**비개발자 설명**:
FOREIGN KEY는 "연결 고리"예요. 사용자를 삭제하면 그 사용자의 프로필, 글, SNS 계정이 자동으로 따라서 삭제돼요 (CASCADE).

---

#### 3. UNIQUE

**users.email**
```sql
ALTER TABLE users
ADD CONSTRAINT unique_users_email UNIQUE (email);
```

**sns_accounts (복합 UNIQUE)**
```sql
ALTER TABLE sns_accounts
ADD CONSTRAINT unique_sns_account
UNIQUE (user_id, platform, account_id);
```
→ 같은 사용자가 같은 플랫폼의 같은 계정을 중복 연동할 수 없음

**비개발자 설명**:
UNIQUE는 "중복 방지"예요. 같은 이메일로 여러 계정을 만들 수 없어요.

---

#### 4. NOT NULL

**필수 필드에 적용**:
- `users.email` - 이메일 필수
- `profiles.name` - 프로필 이름 필수
- `brain_references.content` - 레퍼런스 내용 필수
- `generated_posts.topic` - 글감 필수
- `generated_posts.platform` - 플랫폼 필수

**비개발자 설명**:
NOT NULL은 "필수 입력"이에요. 빈칸으로 저장할 수 없어요.

---

#### 5. CHECK

**이메일 형식 검증**
```sql
ALTER TABLE users
ADD CONSTRAINT check_users_email_format
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$');
```

**플랫폼 값 제한**
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT check_platform_valid
CHECK (platform IN ('instagram', 'twitter', 'blog', 'linkedin', 'brunch', 'medium', 'reddit'));
```

**언어 값 제한**
```sql
ALTER TABLE generated_posts
ADD CONSTRAINT check_language_valid
CHECK (language IN ('ko', 'en'));
```

**레퍼런스 최소 길이**
```sql
ALTER TABLE brain_references
ADD CONSTRAINT check_brain_content_length
CHECK (LENGTH(content) >= 50);

ALTER TABLE hand_references
ADD CONSTRAINT check_hand_content_length
CHECK (LENGTH(content) >= 50);
```

**토큰 수 양수**
```sql
ALTER TABLE api_usage_logs
ADD CONSTRAINT check_tokens_positive
CHECK (tokens_used > 0);
```

**비용 음수 방지**
```sql
ALTER TABLE api_usage_logs
ADD CONSTRAINT check_cost_non_negative
CHECK (cost >= 0);
```

**비개발자 설명**:
CHECK는 "규칙 검사"예요. 레퍼런스는 최소 50자 이상이어야 하고, 플랫폼은 정해진 것만 입력할 수 있어요.

---

#### 6. DEFAULT

**타임스탬프**
```sql
created_at TIMESTAMP NOT NULL DEFAULT NOW()
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
```

**UUID 자동 생성**
```sql
id UUID PRIMARY KEY DEFAULT uuid_generate_v4()
```

**불리언 기본값**
```sql
posted BOOLEAN NOT NULL DEFAULT FALSE
is_active BOOLEAN NOT NULL DEFAULT TRUE
```

**언어 기본값**
```sql
language VARCHAR(10) NOT NULL DEFAULT 'ko'
```

**비개발자 설명**:
DEFAULT는 "기본값"이에요. 사용자가 입력 안 하면 자동으로 채워져요. 예: 언어는 기본 '한글'

---

## 데이터 타입 및 크기

### PostgreSQL 기반 데이터 타입

#### 1. 식별자 (Identifiers)
| 타입 | 사용처 | 이유 |
|-----|--------|------|
| UUID | 모든 테이블의 `id` | 전역 고유성, 분산 시스템 안전, 예측 불가 |

**비개발자 설명**:
UUID는 "세계에서 유일한 번호"예요. 550e8400-e29b-41d4-a716-446655440000 같은 형식이에요.

---

#### 2. 문자열 (Strings)
| 타입 | 최대 길이 | 사용처 | 예시 |
|-----|----------|--------|------|
| VARCHAR(50) | 50자 | platform, api_type | 'instagram', 'openai_generation' |
| VARCHAR(100) | 100자 | profiles.name, brain_references.label | '일상 계정', '내 글' |
| VARCHAR(255) | 255자 | email, account_id | 'user@example.com', '@myinstagram' |
| TEXT | 무제한 | content, topic, access_token | 긴 글, 레퍼런스 내용 |

**선택 기준**:
- 짧고 고정 길이 → VARCHAR(50)
- 중간 길이 → VARCHAR(100), VARCHAR(255)
- 긴 텍스트 → TEXT

**비개발자 설명**:
VARCHAR는 "최대 글자 수 제한이 있는 텍스트"예요. TEXT는 "제한 없는 긴 글"이에요.

---

#### 3. 숫자 (Numbers)
| 타입 | 범위 | 사용처 | 예시 |
|-----|------|--------|------|
| INTEGER | -2,147,483,648 ~ 2,147,483,647 | char_limit, tokens_used | 280, 1200 |
| DECIMAL(10, 6) | 정밀도 10, 소수점 6자리 | cost | 0.000003, 0.072 |

**비개발자 설명**:
INTEGER는 "정수"(1, 2, 3...), DECIMAL은 "소수점 숫자"(0.000003 같은 아주 작은 금액도 정확히 저장)

---

#### 4. 불리언 (Booleans)
| 타입 | 값 | 사용처 | 예시 |
|-----|-----|--------|------|
| BOOLEAN | TRUE / FALSE | posted, is_active, hashtag_support | true, false |

**비개발자 설명**:
BOOLEAN은 "참/거짓"이에요. "포스팅했니?"(posted)에 TRUE(예) 또는 FALSE(아니오)

---

#### 5. 날짜/시간 (Date & Time)
| 타입 | 정밀도 | 사용처 | 예시 |
|-----|--------|--------|------|
| TIMESTAMP | 마이크로초 | created_at, updated_at, expires_at | 2025-01-15 10:30:00.123456 |

**기본값**: `DEFAULT NOW()` (현재 시간 자동 입력)

**비개발자 설명**:
TIMESTAMP는 "정확한 시간 기록"이에요. 2025년 1월 15일 오전 10시 30분까지 저장해요.

---

#### 6. JSONB (Flexible Data)
| 타입 | 용도 | 사용처 | 예시 |
|-----|------|--------|------|
| JSONB | 유연한 구조 데이터 | metadata | {"hashtags": ["카페", "일상"], "char_count": 150} |

**장점**:
- 스키마 변경 없이 새 필드 추가 가능
- 인덱싱 가능 (GIN index)
- 쿼리 가능 (`metadata->>'hashtags'`)

**비개발자 설명**:
JSONB는 "메모장"이에요. 정해진 형식 없이 자유롭게 정보를 저장할 수 있어요. 나중에 필드를 추가해도 OK!

---

#### 7. VECTOR (pgvector)
| 타입 | 차원 | 사용처 | 예시 |
|-----|------|--------|------|
| VECTOR(1536) | 1536차원 | brain_references.embedding, hand_references.embedding | [0.123, -0.456, 0.789, ...] (1536개 숫자) |

**용도**: OpenAI text-embedding-3-small 임베딩 저장 (유사도 검색)

**비개발자 설명**:
VECTOR는 "글의 특징을 1536개 숫자로 표현한 것"이에요. 이 숫자들을 비교하면 "이 글과 비슷한 글"을 찾을 수 있어요!

---

## Migration 전략

### 사용 도구: Prisma Migrate

**선택 이유** (TRD 기반):
- TypeScript 네이티브
- 타입 안전성
- Supabase PostgreSQL과 완벽 호환
- 버전 관리 쉬움

### Migration 파일 구조

```
prisma/
├── schema.prisma          # Prisma 스키마 정의
└── migrations/            # 마이그레이션 파일들
    ├── 20250115_init/
    │   └── migration.sql  # 초기 테이블 생성
    ├── 20250116_add_pgvector/
    │   └── migration.sql  # pgvector 확장 추가
    ├── 20250117_add_platforms/
    │   └── migration.sql  # platforms 테이블 추가
    └── migration_lock.toml
```

### Prisma Schema (schema.prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  extensions = [pgvector(map: "vector")]
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  profiles        Profile[]
  generatedPosts  GeneratedPost[]
  snsAccounts     SnsAccount[]
  apiUsageLogs    ApiUsageLog[]

  @@map("users")
}

model Profile {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  name        String
  description String?
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  user              User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  brainReferences   BrainReference[]
  handReferences    HandReference[]
  generatedPosts    GeneratedPost[]

  @@index([userId])
  @@index([createdAt(sort: Desc)])
  @@map("profiles")
}

model BrainReference {
  id         String   @id @default(uuid())
  profileId  String   @map("profile_id")
  label      String
  content    String   @db.Text
  embedding  Unsupported("vector(1536)")
  metadata   Json?
  createdAt  DateTime @default(now()) @map("created_at")

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@index([createdAt(sort: Desc)])
  @@map("brain_references")
}

model HandReference {
  id         String   @id @default(uuid())
  profileId  String   @map("profile_id")
  label      String
  content    String   @db.Text
  embedding  Unsupported("vector(1536)")
  metadata   Json?
  createdAt  DateTime @default(now()) @map("created_at")

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@index([createdAt(sort: Desc)])
  @@map("hand_references")
}

model GeneratedPost {
  id         String    @id @default(uuid())
  userId     String    @map("user_id")
  profileId  String?   @map("profile_id")
  topic      String    @db.Text
  platform   String
  language   String    @default("ko")
  content    String    @db.Text
  metadata   Json?
  posted     Boolean   @default(false)
  postedAt   DateTime? @map("posted_at")
  createdAt  DateTime  @default(now()) @map("created_at")

  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  profile Profile? @relation(fields: [profileId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([profileId])
  @@index([platform])
  @@index([createdAt(sort: Desc)])
  @@index([posted])
  @@map("generated_posts")
}

model SnsAccount {
  id           String    @id @default(uuid())
  userId       String    @map("user_id")
  platform     String
  accountId    String    @map("account_id")
  accountName  String?   @map("account_name")
  accessToken  String    @map("access_token") @db.Text
  refreshToken String?   @map("refresh_token") @db.Text
  expiresAt    DateTime? @map("expires_at")
  isActive     Boolean   @default(true) @map("is_active")
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, platform, accountId])
  @@index([userId])
  @@index([expiresAt])
  @@map("sns_accounts")
}

model Platform {
  name            String  @id
  displayName     String  @map("display_name")
  charLimit       Int?    @map("char_limit")
  hashtagSupport  Boolean @default(true) @map("hashtag_support")
  emojiSupport    Boolean @default(true) @map("emoji_support")
  apiAvailable    Boolean @default(false) @map("api_available")
  guidelines      String? @db.Text

  @@index([apiAvailable])
  @@map("platforms")
}

model ApiUsageLog {
  id         String   @id @default(uuid())
  userId     String   @map("user_id")
  apiType    String   @map("api_type")
  model      String
  tokensUsed Int      @map("tokens_used")
  cost       Decimal  @db.Decimal(10, 6)
  metadata   Json?
  createdAt  DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([createdAt(sort: Desc)])
  @@index([apiType])
  @@map("api_usage_logs")
}
```

### Migration 명령어

#### 1. 초기 마이그레이션 생성
```bash
npx prisma migrate dev --name init
```

#### 2. 새 마이그레이션 추가
```bash
npx prisma migrate dev --name add_new_feature
```

#### 3. 프로덕션 배포
```bash
npx prisma migrate deploy
```

#### 4. Prisma Client 재생성
```bash
npx prisma generate
```

### pgvector 확장 추가 (수동)

Prisma는 pgvector를 완벽히 지원하지 않으므로, 초기 마이그레이션 후 수동으로 추가:

```sql
-- migrations/20250116_add_pgvector/migration.sql
-- pgvector 확장 활성화
CREATE EXTENSION IF NOT EXISTS vector;

-- brain_references에 embedding 컬럼 추가
ALTER TABLE brain_references
ADD COLUMN embedding vector(1536);

-- hand_references에 embedding 컬럼 추가
ALTER TABLE hand_references
ADD COLUMN embedding vector(1536);

-- pgvector 인덱스 생성
CREATE INDEX idx_brain_embedding ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

CREATE INDEX idx_hand_embedding ON hand_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

### Migration Best Practices

1. **절대 기존 마이그레이션 수정 금지**
   - 새로운 변경사항은 항상 새 마이그레이션 파일로

2. **Staging에서 먼저 테스트**
   - 프로덕션 배포 전 반드시 Staging 환경에서 검증

3. **백업 필수**
   - 프로덕션 마이그레이션 전 반드시 DB 백업
   ```bash
   # Supabase Backup (대시보드에서 수동 또는 CLI)
   supabase db dump > backup_$(date +%Y%m%d).sql
   ```

4. **Rollback 계획**
   - 마이그레이션 실패 시 롤백 SQL 준비
   ```sql
   -- 롤백 예시: add_new_column 마이그레이션 취소
   ALTER TABLE profiles DROP COLUMN new_column;
   ```

5. **작은 단위로 분리**
   - 한 마이그레이션에 너무 많은 변경 금지
   - 예: 테이블 추가 + 인덱스 추가 → 2개 마이그레이션으로 분리

**비개발자 설명**:
Migration은 "집 리모델링 설계도"예요. 데이터베이스 구조를 바꿀 때마다 "20250115_init", "20250116_add_pgvector" 같은 이름으로 기록해요. 나중에 문제 생기면 이전 버전으로 되돌릴 수 있어요!

---

## 샘플 데이터

### 시나리오: 철수의 Creator AI 사용 과정

**철수 (사용자)**:
- 이메일: chulsoo@example.com
- 가입일: 2025-01-15
- 프로필 2개: "일상 계정", "전문가 계정"

### 1. users 테이블
```sql
INSERT INTO users (id, email, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'chulsoo@example.com', '2025-01-15 10:00:00');
```

### 2. profiles 테이블
```sql
INSERT INTO profiles (id, user_id, name, description, created_at) VALUES
('a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', '550e8400-e29b-41d4-a716-446655440000', '일상 계정', '친근하고 밝은 톤', '2025-01-15 11:00:00'),
('d4e5f6g7-h8i9-4j5k-6l7m-8n9o0p1q2r3s', '550e8400-e29b-41d4-a716-446655440000', '전문가 계정', '전문적이고 신뢰감 있는 톤', '2025-01-16 09:00:00');
```

### 3. brain_references 테이블
```sql
INSERT INTO brain_references (id, profile_id, label, content, embedding, created_at) VALUES
('e1f2g3h4-i5j6-4k5l-6m7n-8o9p0q1r2s3t', 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', '내 글',
'오늘 카페에서 작업하면서 느낀 건데, 혼자 일하는 시간이 정말 소중하다는 거예요. 주변의 소음은 오히려 백색소음처럼 느껴지고, 커피 한 잔의 여유가 생각을 정리하는 데 도움이 됐어요.',
'[0.123, -0.456, 0.789, ...]', -- 실제로는 1536개 숫자
'2025-01-15 12:00:00'),

('g3h4i5j6-k7l8-4m5n-6o7p-8q9r0s1t2u3v', 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', 'A 인플루언서',
'창업 초기에는 완벽한 제품보다 빠른 실행이 중요합니다. MVP를 만들어서 시장 반응을 빠르게 확인하고, 그에 맞춰 개선해나가는 것이 성공의 지름길입니다.',
'[0.234, -0.567, 0.890, ...]',
'2025-01-16 10:00:00');
```

### 4. hand_references 테이블
```sql
INSERT INTO hand_references (id, profile_id, label, content, embedding, created_at) VALUES
('i5j6k7l8-m9n0-4o5p-6q7r-8s9t0u1v2w3x', 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', '내 글',
'오늘도 열심히 달렸어요! 화이팅 넘치는 하루였답니다 ㅎㅎ 다들 좋은 하루 보내세요~',
'[0.321, -0.654, 0.987, ...]',
'2025-01-15 13:00:00'),

('k7l8m9n0-o1p2-4q5r-6s7t-8u9v0w1x2y3z', 'd4e5f6g7-h8i9-4j5k-6l7m-8n9o0p1q2r3s', '전문가 톤',
'본 연구에서는 다음과 같은 결과를 도출하였습니다. 이러한 분석을 통해 향후 발전 방향을 제시하고자 합니다.',
'[0.111, -0.222, 0.333, ...]',
'2025-01-16 11:00:00');
```

### 5. generated_posts 테이블
```sql
INSERT INTO generated_posts (id, user_id, profile_id, topic, platform, language, content, metadata, posted, created_at) VALUES
('m9n0o1p2-q3r4-4s5t-6u7v-8w9x0y1z2a3b', '550e8400-e29b-41d4-a716-446655440000', 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
'카페에서 일한 이야기', 'instagram', 'ko',
'오늘 카페에서 작업하는 시간이 정말 행복했어요 ☕

혼자만의 시간이 주는 평온함,
그 속에서 찾은 작은 영감들이
하루를 특별하게 만들어주더라구요 ✨

#카페 #일상 #작업 #힐링타임 #소소한행복',
'{"hashtags": ["카페", "일상", "작업", "힐링타임", "소소한행복"], "char_count": 150}',
true,
'2025-01-17 15:00:00'),

('o1p2q3r4-s5t6-4u5v-6w7x-8y9z0a1b2c3d', '550e8400-e29b-41d4-a716-446655440000', 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
'카페에서 일한 이야기', 'twitter', 'ko',
'카페에서 혼자 일하는 시간 = 최고의 힐링

조용한 공간에서 키보드 두드리는 소리만 들으면서
집중하는 그 순간이 진짜 좋음

이게 바로 나만의 루틴 ☕',
'{"char_count": 98}',
true,
'2025-01-17 15:00:00');
```

### 6. sns_accounts 테이블
```sql
INSERT INTO sns_accounts (id, user_id, platform, account_id, account_name, access_token, expires_at, created_at) VALUES
('q3r4s5t6-u7v8-4w5x-6y7z-8a9b0c1d2e3f', '550e8400-e29b-41d4-a716-446655440000', 'instagram', '@chulsoo_daily', '철수의 일상',
'[ENCRYPTED_TOKEN_12345]', '2025-03-15 00:00:00', '2025-01-15 16:00:00'),

('s5t6u7v8-w9x0-4y5z-6a7b-8c9d0e1f2g3h', '550e8400-e29b-41d4-a716-446655440000', 'twitter', '@chulsoo_kr', '철수',
'[ENCRYPTED_TOKEN_67890]', '2025-02-15 00:00:00', '2025-01-16 17:00:00');
```

### 7. platforms 테이블
```sql
INSERT INTO platforms (name, display_name, char_limit, hashtag_support, api_available, guidelines) VALUES
('instagram', '인스타그램', 2200, true, true, '해시태그 중심, 감성적, 짧은 문장'),
('twitter', '트위터 / X', 280, true, true, '간결, 핵심만, 스레드 가능'),
('blog', '블로그', NULL, true, false, '긴 호흡, 구조화, 서론-본론-결론'),
('linkedin', '링크드인', 3000, true, true, '전문적 톤, 인사이트 중심'),
('brunch', '브런치', NULL, true, false, '서사적, 스토리텔링');
```

### 8. api_usage_logs 테이블
```sql
INSERT INTO api_usage_logs (id, user_id, api_type, model, tokens_used, cost, metadata, created_at) VALUES
('u7v8w9x0-y1z2-4a5b-6c7d-8e9f0g1h2i3j', '550e8400-e29b-41d4-a716-446655440000', 'openai_embedding', 'text-embedding-3-small', 150, 0.000003,
'{"reference_type": "brain", "profile_id": "a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d"}',
'2025-01-15 12:05:00'),

('w9x0y1z2-a3b4-4c5d-6e7f-8g9h0i1j2k3l', '550e8400-e29b-41d4-a716-446655440000', 'openai_generation', 'gpt-4', 1200, 0.072,
'{"topic": "카페에서 일한 이야기", "platform": "instagram"}',
'2025-01-17 15:01:00');
```

**비개발자 설명**:
위 데이터는 "철수가 Creator AI를 사용하는 과정"이에요:
1. 회원가입 (users)
2. "일상 계정" 프로필 생성 (profiles)
3. 뇌/손 레퍼런스 등록 (brain_references, hand_references)
4. "카페에서 일한 이야기" 글감으로 인스타/트위터 글 생성 (generated_posts)
5. 인스타/트위터 계정 연동 (sns_accounts)
6. AI 사용 기록 (api_usage_logs)

---

## 예상 데이터 볼륨

### PRD 성공 지표 기반 예측

**Year 1 (MVP)**: 0-1,000 사용자
**Year 3 (성장기)**: 1,000-10,000 사용자

### Year 1 (MVP) 데이터 볼륨

| 테이블 | 예상 Row 수 | Row 크기 (평균) | 총 크기 |
|-------|-----------|---------------|---------|
| users | 1,000 | 200 bytes | 200 KB |
| profiles | 2,000 (사용자당 2개) | 300 bytes | 600 KB |
| brain_references | 6,000 (프로필당 3개) | 5 KB (임베딩 포함) | 30 MB |
| hand_references | 4,000 (프로필당 2개) | 5 KB | 20 MB |
| generated_posts | 20,000 (사용자당 월 20개 × 1년) | 2 KB | 40 MB |
| sns_accounts | 2,000 (사용자당 2개) | 500 bytes | 1 MB |
| platforms | 10 (고정) | 300 bytes | 3 KB |
| api_usage_logs | 40,000 (생성당 2회 호출) | 300 bytes | 12 MB |
| **총합** | **75,010 rows** | - | **~103 MB** |

**Supabase Free Tier**: 500 MB → ✅ **충분함** (20% 사용)

---

### Year 3 (성장기) 데이터 볼륨

| 테이블 | 예상 Row 수 | Row 크기 (평균) | 총 크기 |
|-------|-----------|---------------|---------|
| users | 10,000 | 200 bytes | 2 MB |
| profiles | 20,000 | 300 bytes | 6 MB |
| brain_references | 60,000 | 5 KB | 300 MB |
| hand_references | 40,000 | 5 KB | 200 MB |
| generated_posts | 600,000 (사용자당 월 20개 × 3년) | 2 KB | 1.2 GB |
| sns_accounts | 20,000 | 500 bytes | 10 MB |
| platforms | 15 | 300 bytes | 5 KB |
| api_usage_logs | 1,200,000 | 300 bytes | 360 MB |
| **총합** | **1,950,015 rows** | - | **~2.08 GB** |

**Supabase Pro**: 8 GB → ✅ **충분함** (26% 사용)

---

### File Storage 별도 계산

**레퍼런스 이미지** (향후 추가):
- Year 1: 사용자당 평균 5장 × 1,000명 = 5,000장 × 200 KB = **1 GB**
- Year 3: 사용자당 평균 10장 × 10,000명 = 100,000장 × 200 KB = **20 GB**

**Supabase Storage**:
- Free Tier: 1 GB → Year 1 충분
- Pro Tier: 100 GB → Year 3 충분 (20% 사용)

---

### 데이터 증가 추세

```
Database Size Growth:
Year 1: 103 MB
Year 2: 1.05 GB (10배 증가)
Year 3: 2.08 GB (2배 증가)
Year 5: ~5 GB (예상)
```

**비개발자 설명**:
Year 1에는 데이터가 "USB 메모리" 정도(103 MB)예요. Year 3에는 "영화 한 편"(2 GB) 정도로 늘어나요. Supabase Pro는 8 GB까지 무료라서 충분해요!

---

## 확장성 고려사항

### Phase 1: MVP (0-1,000 사용자)

**현재 구조로 충분**:
- Single Supabase instance
- Basic indexes
- No caching

**예상 성능**:
- 쿼리 응답 시간: < 100ms
- AI 생성 시간: 5-10초 (OpenAI 호출)
- 동시 접속 가능: ~100명

**비개발자 설명**:
작은 카페예요. 손님 1,000명까지는 현재 구조로 충분히 빠르게 서비스할 수 있어요!

---

### Phase 2: Growth (1,000-10,000 사용자)

**필요한 최적화**:

#### 1. Read Replica 활성화
```sql
-- Supabase Pro에서 Read Replica 생성
-- 읽기 전용 쿼리 분산
```

**효과**: 프로필 조회, 레퍼런스 목록 조회 속도 2배 향상

#### 2. Redis Caching (Upstash)
```javascript
// 자주 조회되는 프로필 캐싱 (10분)
const cachedProfile = await redis.get(`profile:${profileId}`)
if (cachedProfile) return JSON.parse(cachedProfile)
```

**효과**: 반복 조회 쿼리 95% 감소

#### 3. Background Jobs (BullMQ)
```javascript
// AI 생성을 비동기 처리
await generateQueue.add('generate-post', {
  userId, profileId, topic, platform
})
// 사용자는 즉시 응답 받음 → 백그라운드에서 생성
```

**효과**: 사용자 대기 시간 90% 감소 (10초 → 1초)

**비개발자 설명**:
중형 식당으로 확장! "메뉴판 캐싱"(Redis)으로 자주 보는 정보는 빠르게 제공하고, "주문 대기 번호"(Background Jobs)로 AI 생성 중에도 다른 작업 가능해요!

---

### Phase 3: Scale (10,000+ 사용자)

**고급 확장 전략**:

#### 1. Database Sharding (사용자 ID 기반)
```sql
-- Shard 1: user_id 0-4999
-- Shard 2: user_id 5000-9999
-- 각 Shard에 독립적인 PostgreSQL 인스턴스
```

**효과**: 쓰기 성능 2배 향상, 장애 격리

#### 2. pgvector Index Optimization
```sql
-- IVFFlat lists 수 증가
CREATE INDEX idx_brain_embedding ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 1000);  -- 100 → 1000
```

**효과**: 벡터 검색 속도 5배 향상 (레퍼런스 10만 개 기준)

#### 3. Partitioning (날짜 기반)
```sql
-- generated_posts를 월별로 파티션
CREATE TABLE generated_posts_2025_01 PARTITION OF generated_posts
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

**효과**: 쿼리 속도 3배 향상 (최근 3개월 데이터만 조회)

#### 4. CDN Caching (Vercel Edge)
```javascript
// 플랫폼 메타데이터 Edge 캐싱
export const config = {
  runtime: 'edge',
  regions: ['icn1', 'sfo1'], // Seoul, San Francisco
}
```

**효과**: 글로벌 응답 시간 50% 감소

**비개발자 설명**:
프랜차이즈 확장! "여러 지점"(Sharding)으로 나누고, "오래된 주문서는 창고에"(Partitioning) 보관해서 빠르게 운영해요!

---

### Auto-scaling 전략

**Vercel Serverless Functions**:
- CPU > 70% → 자동으로 인스턴스 추가
- 트래픽 감소 → 자동으로 인스턴스 제거

**Supabase Connection Pooling**:
- 15 connections (Free) → 100 connections (Pro) 자동 조정

**비개발자 설명**:
손님 몰리면 자동으로 직원(서버) 추가! 손님 없으면 직원 줄여서 비용 절약!

---

## 데이터 보안

### 1. Password Storage (비밀번호 저장)

**방식**: Supabase Auth (bcrypt 해싱)
```javascript
// 사용자 비밀번호는 절대 평문 저장 안 함
// Supabase Auth가 자동으로 bcrypt 해싱
await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'mypassword123'
})
// DB에는 $2b$10$... 같은 해시값만 저장됨
```

**비개발자 설명**:
비밀번호를 "암호화"해서 저장해요. 해커가 DB를 훔쳐가도 원래 비밀번호를 알 수 없어요!

---

### 2. OAuth Token Encryption (SNS 토큰 암호화)

**방식**: AES-256 암호화
```javascript
// access_token, refresh_token은 AES-256으로 암호화 저장
import crypto from 'crypto'

const algorithm = 'aes-256-gcm'
const key = process.env.ENCRYPTION_KEY // 32 bytes

function encrypt(text) {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(algorithm, key, iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  return `${iv.toString('hex')}:${encrypted}`
}

// 사용
const encryptedToken = encrypt(oauthAccessToken)
await db.sns_accounts.insert({ access_token: encryptedToken })
```

**비개발자 설명**:
인스타그램 연결 "열쇠"를 금고에 보관해요. DB를 해킹당해도 열쇠를 못 써요!

---

### 3. Row Level Security (RLS)

**Supabase RLS로 데이터 접근 제어**:
```sql
-- 사용자는 자기 프로필만 볼 수 있음
CREATE POLICY "Users can view own profiles"
ON profiles
FOR SELECT
USING (auth.uid() = user_id);

-- 사용자는 자기 프로필만 수정할 수 있음
CREATE POLICY "Users can update own profiles"
ON profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- 사용자는 자기 프로필만 삭제할 수 있음
CREATE POLICY "Users can delete own profiles"
ON profiles
FOR DELETE
USING (auth.uid() = user_id);
```

**비개발자 설명**:
"내 집 열쇠는 나만 가져요!" 다른 사용자는 내 프로필, 내 레퍼런스를 절대 못 봐요.

---

### 4. API Key Protection (API 키 보호)

**환경 변수로 관리**:
```bash
# Vercel Environment Variables (암호화 저장)
OPENAI_API_KEY=sk-xxx...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**코드에 절대 하드코딩 금지**:
```javascript
// ❌ 나쁜 예
const apiKey = 'sk-1234567890abcdef'

// ✅ 좋은 예
const apiKey = process.env.OPENAI_API_KEY
```

**비개발자 설명**:
OpenAI API 키를 "금고"에 보관해요. 코드에 직접 쓰면 GitHub에 올렸을 때 해커가 훔쳐갈 수 있어요!

---

### 5. SQL Injection Prevention (SQL 인젝션 방어)

**Prisma ORM 사용**:
```javascript
// ❌ 나쁜 예 (SQL Injection 위험)
const userId = req.query.userId // "1 OR 1=1--"
const result = await db.query(`SELECT * FROM users WHERE id = ${userId}`)

// ✅ 좋은 예 (Prisma가 자동으로 이스케이핑)
const result = await prisma.user.findUnique({
  where: { id: userId }
})
```

**비개발자 설명**:
해커가 "나쁜 명령어"를 보내도 Prisma가 차단해요! SQL Injection 공격을 자동으로 방어합니다.

---

### 6. Data Retention (데이터 보관 기간)

**자동 삭제 정책**:
```sql
-- 90일 지난 생성 기록 자동 삭제 (선택사항)
DELETE FROM generated_posts
WHERE created_at < NOW() - INTERVAL '90 days'
AND posted = FALSE;

-- api_usage_logs는 180일 보관
DELETE FROM api_usage_logs
WHERE created_at < NOW() - INTERVAL '180 days';
```

**GDPR 준수**:
- 사용자 탈퇴 시 모든 데이터 삭제 (ON DELETE CASCADE)
- 데이터 다운로드 기능 제공 (향후)

**비개발자 설명**:
"오래된 영수증은 버리기"예요. 3개월 지난 글 기록은 자동으로 삭제해서 DB 용량 절약!

---

### 7. Backup & Recovery (백업 및 복구)

**Supabase 자동 백업**:
- **일일 백업**: 매일 자동 (7일 보관)
- **Point-in-time Recovery**: Supabase Pro (특정 시점으로 복구)

**Recovery Plan**:
- **RTO (Recovery Time Objective)**: 1시간 (1시간 내 복구)
- **RPO (Recovery Point Objective)**: 24시간 (최대 24시간 데이터 손실)

**수동 백업** (프로덕션 마이그레이션 전):
```bash
supabase db dump > backup_$(date +%Y%m%d).sql
```

**비개발자 설명**:
"데이터 백업"은 "사진 구글 포토에 자동 백업"과 같아요. 실수로 삭제해도 복구할 수 있어요!

---

## 테스트 데이터 시나리오

### Scenario 1: 신규 사용자 Onboarding

**목적**: 회원가입부터 첫 글 생성까지 전체 플로우 테스트

**단계**:
1. **회원가입**
   ```sql
   INSERT INTO users (id, email) VALUES
   ('test-user-1', 'test1@example.com');
   ```

2. **첫 프로필 생성**
   ```sql
   INSERT INTO profiles (id, user_id, name) VALUES
   ('test-profile-1', 'test-user-1', '테스트 계정');
   ```

3. **뇌 레퍼런스 등록** (최소 1개)
   ```sql
   INSERT INTO brain_references (id, profile_id, label, content, embedding) VALUES
   ('test-brain-1', 'test-profile-1', '샘플 글', '이것은 테스트용 샘플 텍스트입니다...', '[...]');
   ```

4. **손 레퍼런스 등록** (최소 1개)
   ```sql
   INSERT INTO hand_references (id, profile_id, label, content, embedding) VALUES
   ('test-hand-1', 'test-profile-1', '샘플 말투', '안녕하세요! 반갑습니다 ^^', '[...]');
   ```

5. **첫 글 생성**
   ```sql
   INSERT INTO generated_posts (id, user_id, profile_id, topic, platform, content) VALUES
   ('test-post-1', 'test-user-1', 'test-profile-1', '테스트 주제', 'instagram', 'AI 생성 테스트 글');
   ```

**검증**:
- ✅ 모든 테이블에 데이터 정상 삽입
- ✅ FOREIGN KEY 관계 정상 동작
- ✅ 유사도 검색 쿼리 정상 실행

---

### Scenario 2: Social Interactions (SNS 연동)

**목적**: SNS 계정 연동 및 포스팅 플로우 테스트

**단계**:
1. **인스타그램 연동**
   ```sql
   INSERT INTO sns_accounts (id, user_id, platform, account_id, access_token, expires_at) VALUES
   ('test-sns-1', 'test-user-1', 'instagram', '@test_account', '[ENCRYPTED]', NOW() + INTERVAL '60 days');
   ```

2. **포스팅 API 호출 시뮬레이션**
   ```sql
   UPDATE generated_posts
   SET posted = TRUE, posted_at = NOW()
   WHERE id = 'test-post-1';
   ```

3. **토큰 만료 체크**
   ```sql
   SELECT * FROM sns_accounts
   WHERE expires_at < NOW() + INTERVAL '7 days';
   -- 만료 임박 토큰 조회
   ```

**검증**:
- ✅ SNS 계정 중복 연동 방지 (UNIQUE 제약)
- ✅ 토큰 만료 알림 쿼리 정상 동작
- ✅ 포스팅 상태 업데이트 성공

---

### Scenario 3: Edge Cases (극단 케이스)

**목적**: 예외 상황 및 제약 조건 테스트

**테스트 케이스**:

#### 3.1 레퍼런스 최소 길이 위반
```sql
-- ❌ 실패 예상 (CHECK 제약 위반)
INSERT INTO brain_references (id, profile_id, label, content, embedding) VALUES
('test-brain-2', 'test-profile-1', '짧은 글', '10자', '[...]');
-- ERROR: CHECK constraint "check_brain_content_length" violated
```

#### 3.2 잘못된 플랫폼 값
```sql
-- ❌ 실패 예상 (CHECK 제약 위반)
INSERT INTO generated_posts (id, user_id, profile_id, topic, platform, content) VALUES
('test-post-2', 'test-user-1', 'test-profile-1', '주제', 'invalid_platform', '내용');
-- ERROR: CHECK constraint "check_platform_valid" violated
```

#### 3.3 사용자 삭제 → CASCADE 동작
```sql
-- 사용자 삭제
DELETE FROM users WHERE id = 'test-user-1';

-- 확인: 관련 데이터 모두 삭제됨
SELECT COUNT(*) FROM profiles WHERE user_id = 'test-user-1';  -- 0
SELECT COUNT(*) FROM generated_posts WHERE user_id = 'test-user-1';  -- 0
SELECT COUNT(*) FROM sns_accounts WHERE user_id = 'test-user-1';  -- 0
```

**검증**:
- ✅ CHECK 제약 정상 동작
- ✅ CASCADE 삭제 정상 동작
- ✅ 잘못된 데이터 입력 차단

---

### Scenario 4: Performance Testing (성능 테스트)

**목적**: 대량 데이터 조회 성능 검증

**데이터 준비**:
```sql
-- 10,000개 레퍼런스 생성 (더미 데이터)
INSERT INTO brain_references (id, profile_id, label, content, embedding)
SELECT
  gen_random_uuid(),
  'test-profile-1',
  'Ref ' || i,
  REPEAT('test content ', 100),
  (SELECT array_agg(random()) FROM generate_series(1, 1536))::vector
FROM generate_series(1, 10000) AS i;
```

**성능 테스트 쿼리**:
```sql
-- 벡터 유사도 검색 (10,000개 중 top 3)
EXPLAIN ANALYZE
SELECT * FROM brain_references
WHERE profile_id = 'test-profile-1'
ORDER BY embedding <=> '[...]'::vector
LIMIT 3;
-- 예상: < 100ms (pgvector 인덱스 사용)
```

**검증**:
- ✅ 쿼리 실행 시간 < 100ms
- ✅ 인덱스 사용 확인 (EXPLAIN ANALYZE)
- ✅ 메모리 사용량 정상

---

### Scenario 5: Data Migration (데이터 마이그레이션)

**목적**: 스키마 변경 시 기존 데이터 보존 검증

**시나리오**:
1. **기존 데이터 백업**
   ```bash
   supabase db dump > backup_before_migration.sql
   ```

2. **새 컬럼 추가 (예: profiles.avatar_url)**
   ```sql
   ALTER TABLE profiles
   ADD COLUMN avatar_url TEXT;
   ```

3. **기존 데이터 확인**
   ```sql
   SELECT id, name, avatar_url FROM profiles WHERE user_id = 'test-user-1';
   -- avatar_url은 NULL (새 컬럼)
   ```

4. **Rollback 테스트**
   ```sql
   ALTER TABLE profiles
   DROP COLUMN avatar_url;
   ```

**검증**:
- ✅ 스키마 변경 후 기존 데이터 유지
- ✅ Rollback 정상 동작
- ✅ 데이터 손실 없음

---

## 다음 단계

이 ERD 문서를 기반으로 다음을 진행할 수 있습니다:

### 1. Database Migration Files (데이터베이스 마이그레이션 파일 생성)

**Prisma Migrate 실행**:
```bash
# 1. Prisma Schema 작성 완료 (위 참고)
# 2. 초기 마이그레이션 생성
npx prisma migrate dev --name init

# 3. Supabase에 배포
npx prisma migrate deploy
```

**수동 SQL 마이그레이션** (pgvector 추가):
```sql
-- migrations/add_pgvector.sql
CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE brain_references ADD COLUMN embedding vector(1536);
ALTER TABLE hand_references ADD COLUMN embedding vector(1536);

CREATE INDEX idx_brain_embedding ON brain_references
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE INDEX idx_hand_embedding ON hand_references
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

---

### 2. ORM Models (백엔드 프레임워크의 모델 코드 생성)

**Prisma Client 생성**:
```bash
npx prisma generate
```

**TypeScript에서 사용**:
```typescript
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

// 프로필 조회
const profile = await prisma.profile.findUnique({
  where: { id: 'a1b2c3...' },
  include: {
    brainReferences: true,
    handReferences: true,
  }
})

// 글 생성 기록 저장
const post = await prisma.generatedPost.create({
  data: {
    userId: '550e8400...',
    profileId: 'a1b2c3...',
    topic: '카페에서 일한 이야기',
    platform: 'instagram',
    content: '오늘 카페에서...',
    posted: false,
  }
})
```

---

### 3. API Implementation (ERD 기반 API 엔드포인트 구현)

**Next.js API Routes**:
```typescript
// app/api/profiles/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  const profiles = await prisma.profile.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(profiles)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { userId, name, description } = body

  const profile = await prisma.profile.create({
    data: { userId, name, description }
  })

  return NextResponse.json(profile)
}
```

---

### 4. Seed Data (개발용 시드 데이터 생성)

**Prisma Seed 파일**:
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // 테스트 사용자 생성
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
    }
  })

  // 테스트 프로필 생성
  const profile = await prisma.profile.create({
    data: {
      userId: user.id,
      name: '테스트 계정',
      description: '개발용 테스트 프로필'
    }
  })

  // 플랫폼 데이터 생성
  await prisma.platform.createMany({
    data: [
      { name: 'instagram', displayName: '인스타그램', charLimit: 2200, hashtagSupport: true, apiAvailable: true },
      { name: 'twitter', displayName: '트위터 / X', charLimit: 280, hashtagSupport: true, apiAvailable: true },
      { name: 'blog', displayName: '블로그', charLimit: null, hashtagSupport: true, apiAvailable: false },
    ]
  })

  console.log('Seed data created!')
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect())
```

**실행**:
```bash
npx prisma db seed
```

---

## Startup Launchpad 6단계 완료!

모든 문서가 성공적으로 생성되었습니다:

1. ✅ **PRD** (prd.md) - Product Requirements Document
2. ✅ **UX Design** (ui-ux.html) - User Experience Design
3. ✅ **UI Design Guide** (design-guide.md) - UI Design System
4. ✅ **TRD** (trd.md) - Technical Requirements Document
5. ✅ **Architecture** (architecture.md) - System Architecture
6. ✅ **ERD** (erd.md) - Entity Relationship Diagram ← **현재 문서**

---

## 이제 개발을 시작할 수 있습니다!

### 개발 순서 권장사항:

#### Phase 1: 기본 인프라 구축
1. **Supabase 프로젝트 생성** (https://supabase.com)
2. **Vercel 프로젝트 연결** (GitHub 연동)
3. **환경 변수 설정** (.env.local)
4. **Prisma 마이그레이션 실행** (`npx prisma migrate dev --name init`)
5. **pgvector 확장 추가** (수동 SQL)

#### Phase 2: 인증 & 프로필 관리
1. Supabase Auth 연동
2. 프로필 CRUD API 구현
3. 레퍼런스 등록 API 구현

#### Phase 3: AI 엔진 개발
1. OpenAI API 연동
2. LangChain 프롬프트 파이프라인
3. pgvector 유사도 검색 구현

#### Phase 4: SNS 연동
1. Instagram/Twitter OAuth 구현
2. SNS API 포스팅 기능
3. 생성 기록 저장

#### Phase 5: 테스트 & 배포
1. 단위 테스트 (Jest)
2. Seed 데이터 생성
3. 프로덕션 배포 (Vercel)

---

**문서 버전**: 1.0
**최종 수정**: 2025-12-29

---

## Sources (웹 검색 출처)

### AI Database Schema Generation
- [AI Schema Generator: Best AI for Database Design & Management 2025 | Index.dev](https://www.index.dev/blog/ai-tools-for-database-schema-generation-optimization)
- [FREE AI Database Schema Generator | Workik](https://workik.com/ai-powered-database-schema-generator)
- [Harnessing AI for Automated Database Schema Generation | Back4App](https://blog.back4app.com/database-schema-ai/)
- [Introducing Schema AI | Backendless](https://backendless.com/introducing-schema-ai-revolutionizing-database-design-with-ai-powered-simplicity/)

### Social Media Management ERDs
- [Social Networking Site ERD | Creately](https://creately.com/diagram/example/ib6aga2l1/social-networking-site-erd)
- [Social Media Platform ERD | Gleek](https://www.gleek.io/templates/social-media-erd)
- [Entity-Relationship Diagram for Social Application | LinkedIn](https://www.linkedin.com/pulse/entity-relationship-diagram-erd-social-application-ijaz-khan-8udwf)
- [E-R Diagram for Social Networking Website | Meera Academy](https://meeraacademy.com/e-r-diagram-for-social-networking-site/)

### Multi-Platform Content Creator Apps
- [Multi-Platform Content Creation Research | ACM](https://dl.acm.org/doi/10.1145/3544548.3581106)
- [Best Database App Builders 2025 | Baserow](https://baserow.io/blog/best-database-app-builders)
- [The Best Database Application Builders 2025 | Softr](https://www.softr.io/blog/database-application-builder)

### AI Writing Assistants
- [AI Database Schema Generator | K2View](https://www.k2view.com/blog/ai-database-schema-generator/)
- [SQL Schema Generator | AI2SQL](https://ai2sql.io/sql-schema-generator)
- [AI Assistant | dbdiagram Docs](https://docs.dbdiagram.io/ai-assistant/)
