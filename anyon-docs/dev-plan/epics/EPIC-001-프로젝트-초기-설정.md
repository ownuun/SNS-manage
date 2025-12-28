# EPIC-001: 프로젝트 초기 설정 및 인프라

**Epic Weight**: 10%
**Epic Description**: Next.js 프로젝트 스캐폴딩, Supabase 설정, DB 스키마, CI/CD 파이프라인

---

## TICKET-001: Next.js 프로젝트 스캐폴딩

**타입**: scaffolding
**Epic**: EPIC-001
**우선순위**: High

### 목표
Next.js 15 (App Router)와 TypeScript, Tailwind CSS, shadcn/ui를 포함한 프론트엔드 프로젝트 기본 구조를 구축합니다.

### 상세 설명
- Next.js 15 최신 버전으로 프로젝트 생성 (App Router 사용)
- TypeScript 엄격 모드 설정
- Tailwind CSS 설치 및 기본 테마 설정
- shadcn/ui 초기화 및 기본 컴포넌트 설치
- ESLint, Prettier 설정
- 프로젝트 기본 폴더 구조 생성 (/app, /components, /lib, /types)
- 절대 경로 import 설정 (@/ 별칭)

### 기술 스택
- Next.js 15.x
- TypeScript 5.x
- Tailwind CSS 3.x
- shadcn/ui (Radix UI 기반)
- ESLint + Prettier

### 구현 단계
1. `npx create-next-app@latest creator-ai --typescript --tailwind --app --eslint` 실행
2. shadcn/ui 초기화: `npx shadcn-ui@latest init`
3. 기본 컴포넌트 설치: `npx shadcn-ui@latest add button card input`
4. tsconfig.json에 경로 별칭 설정 (`@/*`)
5. Prettier 설치 및 .prettierrc 생성
6. tailwind.config.js 커스터마이징 (디자인 시스템 색상)
7. 폴더 구조 생성:
   ```
   /app
     /api
     /(auth)
     /(dashboard)
   /components
     /ui (shadcn)
     /common
   /lib
   /types
   /hooks
   /utils
   ```
8. 기본 레이아웃 및 루트 페이지 설정

### 출력 파일
- `package.json` - 의존성 및 스크립트
- `next.config.js` - Next.js 설정
- `tailwind.config.js` - Tailwind 설정
- `tsconfig.json` - TypeScript 설정
- `components.json` - shadcn/ui 설정
- `.eslintrc.json` - ESLint 규칙
- `.prettierrc` - Prettier 설정
- `app/layout.tsx` - 루트 레이아웃
- `app/page.tsx` - 홈 페이지
- `lib/utils.ts` - 유틸리티 함수

### 검증 명령어
```bash
npm run dev
# http://localhost:3000 접속하여 기본 페이지 확인

npm run build
# 빌드 성공 확인

npm run lint
# 린트 에러 없음 확인
```

### 의존성
- 필요한 티켓: 없음 (첫 번째 티켓)
- 필요한 라이브러리:
  - `next@15.x`
  - `react@18.x`
  - `typescript@5.x`
  - `tailwindcss@3.x`
  - `@radix-ui/react-*` (shadcn 의존성)
  - `class-variance-authority`
  - `clsx`
  - `tailwind-merge`

### 예상 에러 & 해결책

1. **에러**: `Module not found: Can't resolve '@/components/ui/button'`
   - **원인**: tsconfig.json의 경로 별칭이 설정되지 않음
   - **해결**: tsconfig.json의 `paths`에 `"@/*": ["./*"]` 추가

2. **에러**: shadcn/ui 초기화 시 `components.json not found`
   - **원인**: 프로젝트 루트에서 실행하지 않음
   - **해결**: 프로젝트 루트 디렉토리에서 `npx shadcn-ui@latest init` 재실행

3. **에러**: Tailwind CSS 스타일이 적용되지 않음
   - **원인**: app/globals.css에 Tailwind directives 누락
   - **해결**: globals.css에 `@tailwind base; @tailwind components; @tailwind utilities;` 추가

4. **에러**: Next.js 15에서 `use client` 관련 경고
   - **원인**: App Router의 Server Component 기본 동작
   - **해결**: 클라이언트 상호작용이 필요한 컴포넌트에만 `'use client'` 추가

### WebSearch 힌트
- 검색 키워드: ["Next.js 15 App Router setup 2025", "shadcn/ui Next.js 15 installation", "Next.js TypeScript absolute imports"]
- 공식 문서:
  - https://nextjs.org/docs/getting-started/installation
  - https://ui.shadcn.com/docs/installation/next
  - https://tailwindcss.com/docs/guides/nextjs

---

## TICKET-002: Supabase 프로젝트 생성 및 로컬 설정

**타입**: infra
**Epic**: EPIC-001
**우선순위**: High

### 목표
Supabase 클라우드 프로젝트를 생성하고, PostgreSQL 데이터베이스와 pgvector 확장을 활성화하며, Next.js 프로젝트와 연동합니다.

### 상세 설명
- Supabase 클라우드에서 새 프로젝트 생성
- PostgreSQL 15+ 버전 확인
- pgvector 확장 활성화 (AI 임베딩용)
- Supabase Auth 설정 (이메일/비밀번호 활성화)
- Supabase Storage 버킷 생성 (프로필 이미지용)
- 환경 변수 파일 생성 (.env.local)
- Supabase JavaScript 클라이언트 설치 및 초기화
- RLS (Row Level Security) 기본 정책 설정 준비

### 기술 스택
- Supabase (PostgreSQL 15+)
- pgvector 0.5.x
- @supabase/supabase-js 2.x
- @supabase/auth-helpers-nextjs (Next.js 통합)

### 구현 단계
1. Supabase 대시보드(https://app.supabase.com)에서 새 프로젝트 생성
   - Organization: 개인 계정
   - Project name: creator-ai
   - Database password: 안전한 비밀번호 생성 (저장 필수)
   - Region: Northeast Asia (ap-northeast-1 또는 가까운 리전)
2. 프로젝트 생성 완료 대기 (약 2분)
3. SQL Editor에서 pgvector 확장 활성화:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
4. API 키 확인 (Settings → API):
   - `Project URL`
   - `anon/public key`
   - `service_role key` (서버 사이드용, 보안 주의)
5. .env.local 파일 생성 및 환경 변수 추가
6. Supabase 클라이언트 라이브러리 설치:
   ```bash
   npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
   ```
7. lib/supabase 폴더 생성 및 클라이언트 초기화 파일 작성:
   - `lib/supabase/client.ts` (클라이언트용)
   - `lib/supabase/server.ts` (서버 컴포넌트용)
   - `lib/supabase/middleware.ts` (미들웨어용)
8. Authentication 설정 (Dashboard → Authentication → Providers):
   - Email provider 활성화
   - Confirm email 설정 (개발 중 비활성화 가능)
9. Storage 버킷 생성 (Dashboard → Storage):
   - 버킷 이름: `profile-images`
   - Public 버킷으로 생성

### 출력 파일
- `.env.local` - Supabase 환경 변수
  ```
  NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
  SUPABASE_SERVICE_ROLE_KEY=eyJhbGc... (서버 전용)
  ```
- `lib/supabase/client.ts` - 브라우저용 Supabase 클라이언트
- `lib/supabase/server.ts` - 서버 컴포넌트용 클라이언트
- `lib/supabase/middleware.ts` - 인증 미들웨어
- `middleware.ts` (루트) - Next.js 미들웨어

### 검증 명령어
```bash
# Supabase 연결 테스트 (간단한 API 라우트 생성)
npm run dev
# app/api/test-supabase/route.ts 작성 후 테스트

# pgvector 확장 확인 (Supabase SQL Editor)
SELECT * FROM pg_extension WHERE extname = 'vector';

# 환경 변수 확인
node -e "console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)"
```

### 의존성
- 필요한 티켓: TICKET-001 (Next.js 프로젝트 필요)
- 필요한 라이브러리:
  - `@supabase/supabase-js@^2.39.0`
  - `@supabase/auth-helpers-nextjs@^0.8.7`

### 예상 에러 & 해결책

1. **에러**: `Invalid API key`
   - **원인**: .env.local의 환경 변수가 잘못됨 또는 개발 서버 재시작 안 함
   - **해결**:
     - Supabase Dashboard에서 API 키 재확인
     - .env.local 저장 후 `npm run dev` 재시작
     - 환경 변수 앞뒤 공백 제거

2. **에러**: `extension "vector" does not exist`
   - **원인**: pgvector 확장이 활성화되지 않음
   - **해결**:
     - Supabase SQL Editor에서 `CREATE EXTENSION IF NOT EXISTS vector;` 실행
     - 일부 리전에서는 pgvector가 기본 제공되지 않을 수 있음 (리전 확인)

3. **에러**: `fetch failed` 또는 CORS 에러
   - **원인**: Supabase URL이 잘못되었거나 네트워크 문제
   - **해결**:
     - NEXT_PUBLIC_SUPABASE_URL이 `https://`로 시작하는지 확인
     - Supabase 프로젝트가 활성화 상태인지 확인 (일시 중지되지 않음)

4. **에러**: RLS 정책으로 인한 접근 거부
   - **원인**: Row Level Security가 활성화되었지만 정책이 없음
   - **해결**:
     - 개발 초기에는 RLS 비활성화 (테이블별 설정)
     - 또는 기본 정책 생성: `ALLOW ALL TO authenticated`

### WebSearch 힌트
- 검색 키워드: ["Supabase Next.js 15 setup 2025", "pgvector Supabase enable", "Supabase auth helpers Next.js App Router"]
- 공식 문서:
  - https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
  - https://supabase.com/docs/guides/ai/vector-columns
  - https://supabase.com/docs/guides/auth/auth-helpers/nextjs

---

## TICKET-003: Prisma 스키마 및 DB 마이그레이션

**타입**: database
**Epic**: EPIC-001
**우선순위**: High

### 목표
ERD 설계를 기반으로 Prisma 스키마를 작성하고, Supabase PostgreSQL에 8개 테이블을 생성합니다.

### 상세 설명
- Prisma ORM 설치 및 초기화
- Supabase PostgreSQL 연결 설정
- ERD 기반 8개 테이블 스키마 작성:
  1. `users` - Supabase Auth 연동 (uuid)
  2. `profiles` - 사용자 프로필 (1사용자 → N프로필)
  3. `brain_references` - AI 학습 자료 (RAG용, pgvector)
  4. `hand_references` - 글쓰기 샘플 (pgvector)
  5. `generated_posts` - 생성된 콘텐츠
  6. `sns_accounts` - SNS 계정 정보
  7. `platforms` - 플랫폼 정의 (블로그, 인스타그램 등)
  8. `api_usage_logs` - API 사용량 추적
- pgvector 타입 정의 (Unsupported 타입 사용)
- Prisma 마이그레이션 실행
- Prisma Client 생성

### 기술 스택
- Prisma 5.x
- PostgreSQL 15+ (Supabase)
- pgvector (vector 타입)

### 구현 단계
1. Prisma 설치:
   ```bash
   npm install prisma @prisma/client
   npx prisma init
   ```
2. .env 파일에 DATABASE_URL 추가 (Supabase 연결 문자열):
   ```
   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres?pgbouncer=true&connection_limit=1"
   DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres"
   ```
   - PASSWORD: Supabase 프로젝트 생성 시 설정한 비밀번호
   - PROJECT_REF: Supabase 프로젝트 URL에서 확인 (Settings → Database)
3. prisma/schema.prisma 작성:
   - generator 설정: `previewFeatures = ["postgresqlExtensions"]`
   - datasource 설정: `extensions = [vector]`
   - 8개 모델 정의 (상세 스키마는 아래 참조)
4. 스키마 포맷 및 검증:
   ```bash
   npx prisma format
   npx prisma validate
   ```
5. 마이그레이션 생성 및 실행:
   ```bash
   npx prisma migrate dev --name init
   ```
6. Prisma Client 생성:
   ```bash
   npx prisma generate
   ```
7. Prisma Studio로 데이터베이스 확인:
   ```bash
   npx prisma studio
   ```

### Prisma 스키마 상세 (schema.prisma)

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  directUrl  = env("DIRECT_URL")
  extensions = [vector]
}

// 1. Users - Supabase Auth 연동
model User {
  id              String    @id @db.Uuid // Supabase Auth uid
  email           String    @unique
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  profiles        Profile[]
  apiUsageLogs    ApiUsageLog[]

  @@map("users")
}

// 2. Profiles - 1사용자 → N프로필
model Profile {
  id              String    @id @default(uuid()) @db.Uuid
  userId          String    @map("user_id") @db.Uuid
  name            String
  description     String?
  avatarUrl       String?   @map("avatar_url")
  isDefault       Boolean   @default(false) @map("is_default")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  brainReferences BrainReference[]
  handReferences  HandReference[]
  generatedPosts  GeneratedPost[]
  snsAccounts     SnsAccount[]

  @@index([userId])
  @@map("profiles")
}

// 3. Brain References - AI 학습 자료 (RAG)
model BrainReference {
  id              String    @id @default(uuid()) @db.Uuid
  profileId       String    @map("profile_id") @db.Uuid
  title           String
  content         String    @db.Text
  sourceUrl       String?   @map("source_url")
  embedding       Unsupported("vector(1536)")? // OpenAI embedding dimension
  metadata        Json?
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  profile         Profile   @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@map("brain_references")
}

// 4. Hand References - 글쓰기 샘플
model HandReference {
  id              String    @id @default(uuid()) @db.Uuid
  profileId       String    @map("profile_id") @db.Uuid
  platform        String    // "blog", "instagram", "twitter" 등
  content         String    @db.Text
  style           String?   // "formal", "casual", "humorous" 등
  embedding       Unsupported("vector(1536)")?
  metadata        Json?
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  profile         Profile   @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@index([platform])
  @@map("hand_references")
}

// 5. Generated Posts - 생성된 콘텐츠
model GeneratedPost {
  id              String    @id @default(uuid()) @db.Uuid
  profileId       String    @map("profile_id") @db.Uuid
  platformId      String    @map("platform_id") @db.Uuid
  title           String?
  content         String    @db.Text
  status          String    @default("draft") // "draft", "published", "scheduled"
  publishedAt     DateTime? @map("published_at")
  metadata        Json?     // 이미지, 태그 등
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  profile         Profile   @relation(fields: [profileId], references: [id], onDelete: Cascade)
  platform        Platform  @relation(fields: [platformId], references: [id])

  @@index([profileId])
  @@index([platformId])
  @@index([status])
  @@map("generated_posts")
}

// 6. SNS Accounts - SNS 계정 정보
model SnsAccount {
  id              String    @id @default(uuid()) @db.Uuid
  profileId       String    @map("profile_id") @db.Uuid
  platformId      String    @map("platform_id") @db.Uuid
  accountName     String    @map("account_name")
  accessToken     String?   @map("access_token") @db.Text // 암호화 권장
  refreshToken    String?   @map("refresh_token") @db.Text
  expiresAt       DateTime? @map("expires_at")
  isActive        Boolean   @default(true) @map("is_active")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  profile         Profile   @relation(fields: [profileId], references: [id], onDelete: Cascade)
  platform        Platform  @relation(fields: [platformId], references: [id])

  @@unique([profileId, platformId])
  @@index([profileId])
  @@map("sns_accounts")
}

// 7. Platforms - 플랫폼 정의
model Platform {
  id              String    @id @default(uuid()) @db.Uuid
  name            String    @unique // "blog", "instagram", "twitter", etc.
  displayName     String    @map("display_name")
  icon            String?   // 아이콘 URL
  isActive        Boolean   @default(true) @map("is_active")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  generatedPosts  GeneratedPost[]
  snsAccounts     SnsAccount[]

  @@map("platforms")
}

// 8. API Usage Logs - API 사용량 추적
model ApiUsageLog {
  id              String    @id @default(uuid()) @db.Uuid
  userId          String    @map("user_id") @db.Uuid
  apiType         String    @map("api_type") // "openai", "langchain", etc.
  endpoint        String?
  tokensUsed      Int?      @map("tokens_used")
  cost            Float?    @db.DoublePrecision
  requestData     Json?     @map("request_data")
  responseData    Json?     @map("response_data")
  createdAt       DateTime  @default(now()) @map("created_at")

  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([apiType])
  @@index([createdAt])
  @@map("api_usage_logs")
}
```

### 출력 파일
- `prisma/schema.prisma` - Prisma 스키마 정의
- `prisma/migrations/[TIMESTAMP]_init/migration.sql` - 마이그레이션 SQL
- `.env` (추가) - DATABASE_URL, DIRECT_URL
- `lib/prisma.ts` - Prisma Client 싱글톤 인스턴스

### 검증 명령어
```bash
# 스키마 검증
npx prisma validate

# 마이그레이션 상태 확인
npx prisma migrate status

# Prisma Studio로 테이블 확인
npx prisma studio
# http://localhost:5555 접속

# Supabase SQL Editor에서 테이블 확인
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

# pgvector 확장 확인
SELECT * FROM pg_extension WHERE extname = 'vector';
```

### 의존성
- 필요한 티켓: TICKET-002 (Supabase 프로젝트 필요)
- 필요한 라이브러리:
  - `prisma@^5.8.0`
  - `@prisma/client@^5.8.0`

### 예상 에러 & 해결책

1. **에러**: `P1001: Can't reach database server`
   - **원인**: DATABASE_URL이 잘못되었거나 Supabase 연결 실패
   - **해결**:
     - Supabase Dashboard → Settings → Database에서 Connection String 재확인
     - `?pgbouncer=true` 파라미터 확인 (Connection Pooling용)
     - DIRECT_URL은 pgbouncer 없이 직접 연결 (마이그레이션용)

2. **에러**: `P3006: Migration failed - extension "vector" does not exist`
   - **원인**: pgvector 확장이 활성화되지 않음
   - **해결**:
     - Supabase SQL Editor에서 `CREATE EXTENSION IF NOT EXISTS vector;` 먼저 실행
     - schema.prisma의 `extensions = [vector]` 확인

3. **에러**: `Type "vector" is not supported`
   - **원인**: Prisma가 pgvector 타입을 네이티브로 지원하지 않음
   - **해결**:
     - `Unsupported("vector(1536)")` 타입 사용
     - Prisma 5.0 이상 버전 사용 (Unsupported 타입 지원)

4. **에러**: `Unique constraint violation on users.id`
   - **원인**: Supabase Auth의 uuid와 Prisma User 모델 불일치
   - **해결**:
     - User 모델의 id를 `@default(uuid())`가 아닌 수동 입력으로 설정
     - Supabase Auth 가입 시 `auth.users.id`를 Prisma User 테이블에 수동 삽입

5. **에러**: `prisma migrate dev` 실행 시 "shadow database" 에러
   - **원인**: Supabase는 shadow database를 허용하지 않음
   - **해결**:
     - `--create-only` 플래그 사용: `npx prisma migrate dev --create-only`
     - 생성된 마이그레이션을 `npx prisma migrate deploy`로 수동 적용

### WebSearch 힌트
- 검색 키워드: ["Prisma Supabase setup 2025", "Prisma pgvector vector type", "Prisma migrate Supabase connection pooling"]
- 공식 문서:
  - https://www.prisma.io/docs/guides/database/supabase
  - https://supabase.com/docs/guides/integrations/prisma
  - https://github.com/pgvector/pgvector#prisma

---

## TICKET-004: Vercel 배포 및 CI/CD 설정

**타입**: cicd
**Epic**: EPIC-001
**우선순위**: Medium

### 목표
GitHub 저장소와 Vercel을 연동하여 자동 배포 파이프라인을 구축하고, 환경 변수를 안전하게 관리합니다.

### 상세 설명
- GitHub 저장소 생성 및 초기 커밋
- Vercel 프로젝트 생성 및 GitHub 연동
- main 브랜치 푸시 시 자동 배포 설정
- Preview 배포 (PR 브랜치) 설정
- Vercel 환경 변수 설정 (Production, Preview, Development)
- 빌드 최적화 설정
- 배포 알림 설정 (선택사항)
- 도메인 설정 (선택사항)

### 기술 스택
- Vercel (호스팅 플랫폼)
- GitHub (버전 관리 + CI/CD 트리거)
- Next.js 15 (자동 최적화)

### 구현 단계
1. **GitHub 저장소 생성**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Next.js + Supabase + Prisma setup"
   git branch -M main
   git remote add origin https://github.com/[username]/creator-ai.git
   git push -u origin main
   ```

2. **Vercel 프로젝트 생성**:
   - https://vercel.com 접속 및 로그인 (GitHub 계정 연동)
   - "Add New Project" 클릭
   - GitHub에서 `creator-ai` 저장소 선택
   - Framework Preset: Next.js 자동 감지
   - Root Directory: `.` (루트)
   - Build Command: `npm run build` (기본값)
   - Output Directory: `.next` (기본값)

3. **환경 변수 설정** (Vercel Dashboard → Settings → Environment Variables):
   - Production 환경:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
     SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
     DATABASE_URL=postgresql://...?pgbouncer=true
     DIRECT_URL=postgresql://...
     OPENAI_API_KEY=sk-...
     ```
   - Preview, Development 환경에도 동일하게 설정 (또는 별도 Supabase 프로젝트)

4. **자동 배포 설정 확인**:
   - Git Integration 탭에서 Auto-deploy 활성화 확인
   - Production Branch: `main`
   - Preview Branches: All branches (PR용)

5. **빌드 최적화**:
   - Vercel Dashboard → Settings → General:
     - Node.js Version: 20.x (최신 LTS)
     - Install Command: `npm install` (또는 `npm ci`)
   - next.config.js에 최적화 옵션 추가:
     ```js
     module.exports = {
       output: 'standalone', // Docker/자체 호스팅 시
       images: {
         domains: ['xxxxx.supabase.co'], // Supabase Storage
       },
     }
     ```

6. **배포 테스트**:
   - 코드 수정 후 GitHub에 푸시
   - Vercel Dashboard에서 배포 로그 확인
   - 배포 완료 후 Production URL 접속 테스트

7. **GitHub Actions 설정 (선택사항)**:
   - Vercel이 자동 배포를 처리하므로 필수는 아님
   - 추가 테스트, 린팅이 필요한 경우 GitHub Actions 사용:
     ```yaml
     # .github/workflows/ci.yml
     name: CI
     on: [pull_request]
     jobs:
       test:
         runs-on: ubuntu-latest
         steps:
           - uses: actions/checkout@v3
           - uses: actions/setup-node@v3
             with:
               node-version: '20'
           - run: npm ci
           - run: npm run lint
           - run: npm run build
     ```

8. **도메인 설정 (선택사항)**:
   - Vercel Dashboard → Settings → Domains
   - 커스텀 도메인 추가 (예: creator-ai.com)
   - DNS 레코드 설정 (A/CNAME)

### 출력 파일
- `.github/workflows/ci.yml` (선택사항) - GitHub Actions CI
- `vercel.json` (선택사항) - Vercel 설정 오버라이드
- `.vercelignore` (선택사항) - 배포 제외 파일

### 검증 명령어
```bash
# 로컬 빌드 테스트 (Vercel CLI 설치 후)
npm install -g vercel
vercel dev
# http://localhost:3000 접속

# Vercel에 수동 배포 (테스트용)
vercel --prod

# 배포 상태 확인
vercel ls

# 환경 변수 확인 (로컬)
vercel env pull .env.local
```

### 의존성
- 필요한 티켓: TICKET-001 (Next.js 프로젝트), TICKET-002 (Supabase 환경 변수)
- 필요한 도구:
  - GitHub 계정
  - Vercel 계정 (무료 Hobby 플랜)
  - Git CLI

### 예상 에러 & 해결책

1. **에러**: Vercel 빌드 실패 - `Module not found`
   - **원인**: 로컬에만 설치된 패키지가 있거나 package.json 미동기화
   - **해결**:
     - `npm install` 후 package-lock.json 커밋
     - `node_modules` 삭제 후 재설치 테스트
     - Vercel 빌드 로그에서 누락된 패키지 확인

2. **에러**: 환경 변수 `undefined`
   - **원인**: Vercel 환경 변수가 설정되지 않았거나 재배포 안 함
   - **해결**:
     - Vercel Dashboard → Settings → Environment Variables 확인
     - 환경 변수 추가 후 **Redeploy** 필수 (자동 재배포 안 됨)
     - `NEXT_PUBLIC_` 접두사 확인 (클라이언트 노출용)

3. **에러**: Prisma Client 생성 실패
   - **원인**: 빌드 시 `prisma generate`가 실행되지 않음
   - **해결**:
     - package.json의 `postinstall` 스크립트 추가:
       ```json
       "scripts": {
         "postinstall": "prisma generate"
       }
       ```
     - Vercel이 자동으로 postinstall 실행

4. **에러**: Supabase 연결 실패 (production)
   - **원인**: DATABASE_URL에 localhost 또는 잘못된 URL
   - **해결**:
     - Vercel 환경 변수에 Supabase 클라우드 URL 사용
     - `?pgbouncer=true` 파라미터 확인 (Connection Pooling)
     - Supabase 프로젝트가 활성 상태인지 확인

5. **에러**: GitHub Actions에서 Vercel 중복 배포
   - **원인**: Vercel과 GitHub Actions가 모두 배포 시도
   - **해결**:
     - GitHub Actions는 테스트/린팅만 수행
     - Vercel Integration이 배포 담당 (권장)
     - 또는 GitHub Actions에서 Vercel CLI로 통합 배포

6. **에러**: `output: 'standalone'` 설정 시 이미지 로딩 실패
   - **원인**: Standalone 모드는 주로 Docker용, Vercel은 기본 모드 권장
   - **해결**:
     - Vercel 배포 시 `output: 'standalone'` 제거
     - next.config.js를 환경별로 분기 (선택사항)

### WebSearch 힌트
- 검색 키워드: ["Vercel Next.js 15 deployment 2025", "Vercel environment variables Supabase", "Next.js Prisma Vercel build"]
- 공식 문서:
  - https://vercel.com/docs/deployments/overview
  - https://nextjs.org/docs/deployment
  - https://vercel.com/docs/concepts/projects/environment-variables

---

## Epic 완료 체크리스트

### TICKET-001 완료 확인
- [ ] `npm run dev`로 Next.js 서버 실행 성공
- [ ] shadcn/ui 버튼 컴포넌트 렌더링 확인
- [ ] TypeScript 타입 에러 없음
- [ ] Tailwind CSS 스타일 적용 확인

### TICKET-002 완료 확인
- [ ] Supabase 프로젝트 생성 완료
- [ ] pgvector 확장 활성화 확인
- [ ] Supabase 클라이언트 연결 테스트 성공
- [ ] .env.local 파일 안전하게 관리 (gitignore 추가)

### TICKET-003 완료 확인
- [ ] `npx prisma migrate status`로 마이그레이션 적용 확인
- [ ] Prisma Studio에서 8개 테이블 확인
- [ ] pgvector 칼럼 타입 확인 (brain_references, hand_references)
- [ ] 외래 키 관계 정상 동작 확인

### TICKET-004 완료 확인
- [ ] Vercel 배포 성공 (Production URL 접속 가능)
- [ ] 환경 변수 정상 로드 확인
- [ ] Supabase 연결 테스트 (production 환경)
- [ ] GitHub 푸시 시 자동 배포 동작 확인

---

## 다음 단계 (EPIC-002 준비)

EPIC-001 완료 후, 다음 Epic으로 진행합니다:
- **EPIC-002**: 인증 및 사용자 관리 (Supabase Auth 통합)
- **EPIC-003**: Brain/Hand References 업로드 및 임베딩
- **EPIC-004**: AI 콘텐츠 생성 엔진 (LangChain + OpenAI)

---

**작성일**: 2025-12-29
**Epic Owner**: AI Development Team
**검토자**: Technical Lead
