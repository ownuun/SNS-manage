# EPIC-001: 프로젝트 스캐폴딩 및 인프라 설정 (10% 비중)

> 프로젝트 초기 구조 생성, 의존성 설치, Supabase 설정, CI/CD 파이프라인 구축

---

## TICKET-001: Next.js 프로젝트 초기화 및 기본 설정

**Type**: `scaffolding`
**Priority**: P0 (최고 우선순위)
**Estimated Effort**: 2시간

### 📋 Description

Next.js 15 (App Router) 프로젝트를 생성하고, TRD에 정의된 기술 스택을 설정합니다.

### 🎯 Acceptance Criteria

- [x] Next.js 15.x 프로젝트 생성 완료
- [x] TypeScript 설정 완료
- [x] Tailwind CSS 설정 완료
- [x] src/ 디렉토리 구조 설정
- [x] eslint, prettier 설정
- [x] `pnpm dev` 실행 시 localhost:3000에서 정상 작동

### 🔧 Implementation Details

#### 1. 프로젝트 초기화

```bash
# Next.js 프로젝트 생성
npx create-next-app@latest creator-ai \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

cd creator-ai
```

#### 2. 폴더 구조 생성

**참조**: Architecture.md 라인 1259-1292 (폴더 구조)

```bash
mkdir -p src/app/(auth)/login
mkdir -p src/app/(auth)/signup
mkdir -p src/app/(dashboard)/profiles
mkdir -p src/app/(dashboard)/write
mkdir -p src/app/(dashboard)/result
mkdir -p src/app/api/auth
mkdir -p src/app/api/profiles
mkdir -p src/app/api/references
mkdir -p src/app/api/generate
mkdir -p src/app/api/sns
mkdir -p src/components/ui
mkdir -p src/components/features
mkdir -p src/lib/supabase
mkdir -p src/lib/langchain
mkdir -p src/lib/sns
mkdir -p src/store
mkdir -p src/types
mkdir -p prisma
```

#### 3. Package.json 스크립트 추가

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "format": "prettier --write \"src/**/*.{ts,tsx,md}\""
  }
}
```

#### 4. ESLint & Prettier 설정

**.eslintrc.json**:
```json
{
  "extends": ["next/core-web-vitals", "prettier"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "warn",
    "no-console": "warn"
  }
}
```

**.prettierrc**:
```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5"
}
```

#### 5. tsconfig.json 최적화

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 🧪 TDD Tests

**Test File**: `src/__tests__/setup.test.ts`

```typescript
describe('Project Setup', () => {
  it('should have correct TypeScript configuration', () => {
    const tsconfig = require('../../tsconfig.json')
    expect(tsconfig.compilerOptions.strict).toBe(true)
  })

  it('should have Next.js dependencies installed', () => {
    const packageJson = require('../../package.json')
    expect(packageJson.dependencies.next).toBeDefined()
    expect(packageJson.dependencies.react).toBeDefined()
  })
})
```

### ⚠️ Possible Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `Error: Cannot find module 'next'` | Dependencies not installed | Run `pnpm install` |
| `TypeScript error: Cannot find module '@/...'` | Path alias not configured | Check tsconfig.json paths configuration |
| `Port 3000 already in use` | Another process using port 3000 | Kill process or use `PORT=3001 pnpm dev` |

### 🔍 WebSearch Hints

**Keywords**: `Next.js 15 App Router setup 2025`, `TypeScript Next.js configuration`
**Trusted Domains**: nextjs.org, vercel.com
**Official Docs**: https://nextjs.org/docs/getting-started/installation

### ✅ Validation Commands

```bash
# 타입 체크
pnpm type-check

# Lint 체크
pnpm lint

# 개발 서버 실행
pnpm dev

# 프로덕션 빌드 테스트
pnpm build
```

### 📦 Dependencies

**필수 패키지**:
```bash
pnpm add next@latest react react-dom
pnpm add -D typescript @types/react @types/node
pnpm add -D eslint eslint-config-next prettier eslint-config-prettier
pnpm add -D @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

**버전**:
- next: ^15.0.0
- react: ^18.3.0
- typescript: ^5.3.0

### 🔗 Blocked By

None (첫 번째 티켓)

### 🔗 Blocks

- TICKET-002, TICKET-003, TICKET-004 (모든 후속 티켓)

---

## TICKET-002: Supabase 프로젝트 설정 및 연동

**Type**: `database`
**Priority**: P0
**Estimated Effort**: 3시간

### 📋 Description

Supabase 프로젝트 생성, PostgreSQL + pgvector 설정, Next.js와 연동

**참조**:
- TRD.md 라인 65 (Supabase BaaS 선택 이유)
- Architecture.md 라인 146-160 (Database Layer)

### 🎯 Acceptance Criteria

- [x] Supabase 프로젝트 생성 완료
- [x] pgvector extension 활성화
- [x] Supabase 클라이언트 설정 완료
- [x] 환경 변수 설정
- [x] Database connection 테스트 성공

### 🔧 Implementation Details

#### 1. Supabase 프로젝트 생성

1. https://supabase.com 접속 → 회원가입/로그인
2. "New Project" 클릭
   - Name: `creator-ai`
   - Database Password: 강력한 비밀번호 생성 (1Password 등 사용)
   - Region: `Northeast Asia (Tokyo)` (한국과 가장 가까움)
   - Plan: Free tier
3. 프로젝트 생성 완료 대기 (약 2분)

#### 2. pgvector Extension 활성화

**SQL Editor**에서 실행:

```sql
-- pgvector extension 설치 (AI 임베딩용)
CREATE EXTENSION IF NOT EXISTS vector;

-- 설치 확인
SELECT * FROM pg_extension WHERE extname = 'vector';
```

**참조**: Architecture.md 라인 161-170 (Vector Store - pgvector)

#### 3. Supabase 클라이언트 패키지 설치

```bash
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
```

#### 4. 환경 변수 설정

**.env.local** 생성:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SERVICE_ROLE_KEY]

# OpenAI (나중에 추가)
# OPENAI_API_KEY=sk-xxx
```

**⚠️ 주의**: `.env.local`을 `.gitignore`에 추가!

#### 5. Supabase 클라이언트 생성

**src/lib/supabase/client.ts**:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**src/lib/supabase/server.ts** (Server Components용):

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
}
```

#### 6. Database Connection 테스트

**src/app/api/health/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = createClient()

    // Database 연결 테스트
    const { data, error } = await supabase
      .from('_prisma_migrations') // 기본 테이블
      .select('*')
      .limit(1)

    if (error) throw error

    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      message: error.message
    }, { status: 500 })
  }
}
```

**테스트**: `curl http://localhost:3000/api/health`

### 🧪 TDD Tests

**Test File**: `src/__tests__/supabase.test.ts`

```typescript
import { supabase } from '@/lib/supabase/client'

describe('Supabase Connection', () => {
  it('should connect to Supabase', async () => {
    const { data, error } = await supabase.from('_prisma_migrations').select('*').limit(1)
    expect(error).toBeNull()
  })

  it('should have pgvector extension installed', async () => {
    const { data, error } = await supabase.rpc('check_pgvector')
    expect(error).toBeNull()
  })
})
```

### ⚠️ Possible Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `Invalid API key` | 환경 변수 잘못 설정 | Supabase Dashboard에서 API Keys 재확인 |
| `Extension "vector" does not exist` | pgvector 미설치 | SQL Editor에서 `CREATE EXTENSION vector;` 실행 |
| `Connection timeout` | Region 너무 멀거나 네트워크 문제 | Region을 Tokyo로 변경, 네트워크 확인 |

### 🔍 WebSearch Hints

**Keywords**: `Supabase Next.js 15 setup`, `pgvector Supabase installation`
**Official Docs**:
- https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- https://supabase.com/docs/guides/ai/vector-columns

### ✅ Validation Commands

```bash
# Health check API 테스트
curl http://localhost:3000/api/health

# Supabase CLI로 로컬 테스트 (선택사항)
npx supabase start
```

### 📦 Dependencies

**필수 파일**:
- `.env.local` (환경 변수)
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`

**필수 패키지**:
- @supabase/supabase-js
- @supabase/auth-helpers-nextjs
- @supabase/ssr

### 🔗 Blocked By

- TICKET-001 (Next.js 프로젝트 생성)

### 🔗 Blocks

- TICKET-005 (Prisma 스키마 작성)
- EPIC-002 (사용자 인증)

---

## TICKET-003: Vercel 배포 설정

**Type**: `cicd`
**Priority**: P1
**Estimated Effort**: 1시간

### 📋 Description

Vercel에 프로젝트 배포, 환경 변수 설정, 자동 배포 파이프라인 구축

**참조**: Architecture.md 라인 540-608 (배포 아키텍처)

### 🎯 Acceptance Criteria

- [x] Vercel 프로젝트 생성 완료
- [x] GitHub 연동 완료
- [x] 환경 변수 설정 완료
- [x] `main` 브랜치 push 시 자동 배포
- [x] Preview 배포 활성화 (PR마다 별도 URL)

### 🔧 Implementation Details

#### 1. GitHub Repository 생성

```bash
git init
git add .
git commit -m "Initial commit: Next.js + Supabase setup"
git branch -M main
git remote add origin https://github.com/[YOUR_USERNAME]/creator-ai.git
git push -u origin main
```

#### 2. Vercel 프로젝트 생성

1. https://vercel.com 접속 → GitHub 로그인
2. "New Project" 클릭
3. GitHub repository `creator-ai` 선택
4. Framework Preset: Next.js (자동 감지)
5. Build & Development Settings: 기본값
6. Environment Variables 추가:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Encrypted 체크!)
7. "Deploy" 클릭

#### 3. Custom Domain 설정 (선택사항)

**참조**: Architecture.md 라인 602-607 (Domain 및 SSL)

1. Vercel Dashboard → Settings → Domains
2. Custom Domain 추가: `creator-ai.com`
3. DNS 설정:
   - A Record: `76.76.21.21`
   - CNAME: `cname.vercel-dns.com`
4. SSL 자동 활성화 (Let's Encrypt)

#### 4. CI/CD Pipeline 확인

**Workflow**:
1. Local 코드 변경
2. `git push origin main`
3. Vercel 자동 감지 → Build → Deploy
4. 배포 완료 알림 (Slack 연동 가능)

**참조**: Architecture.md 라인 609-634 (CI/CD Pipeline)

### 🧪 TDD Tests

자동화 테스트는 다음 티켓에서 진행 (TICKET-004)

### ⚠️ Possible Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `Build failed: Module not found` | 의존성 누락 | `pnpm install` 후 다시 커밋 |
| `Environment variable missing` | Vercel 환경 변수 미설정 | Vercel Dashboard에서 환경 변수 추가 |
| `Deployment timeout` | 빌드 시간 초과 (10분) | 불필요한 의존성 제거, 빌드 최적화 |

### 🔍 WebSearch Hints

**Keywords**: `Vercel Next.js 15 deployment`, `Vercel environment variables`
**Official Docs**: https://vercel.com/docs/deployments/overview

### ✅ Validation Commands

```bash
# Production URL 확인
curl https://creator-ai.vercel.app/api/health

# Preview URL 확인 (PR 생성 후)
curl https://creator-ai-git-feature-xxx.vercel.app/api/health
```

### 📦 Dependencies

**필수 조건**:
- GitHub repository
- Vercel 계정
- `.env.local`의 모든 환경 변수

### 🔗 Blocked By

- TICKET-001, TICKET-002

### 🔗 Blocks

- None (배포는 독립적)

---

## TICKET-004: 테스트 프레임워크 설정 (Jest + React Testing Library)

**Type**: `test`
**Priority**: P2
**Estimated Effort**: 2시간

### 📋 Description

Jest, React Testing Library 설정, 테스트 커버리지 도구 구축

### 🎯 Acceptance Criteria

- [x] Jest 설정 완료
- [x] React Testing Library 설정 완료
- [x] `pnpm test` 실행 가능
- [x] 샘플 테스트 작성 및 통과

### 🔧 Implementation Details

#### 1. 패키지 설치

```bash
pnpm add -D jest @testing-library/react @testing-library/jest-dom jest-environment-jsdom
pnpm add -D @testing-library/user-event
```

#### 2. Jest 설정

**jest.config.js**:

```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testEnvironment: 'jest-environment-jsdom',
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
  ],
}

module.exports = createJestConfig(customJestConfig)
```

**jest.setup.js**:

```javascript
import '@testing-library/jest-dom'
```

#### 3. Package.json 스크립트 추가

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

#### 4. 샘플 테스트 작성

**src/__tests__/example.test.tsx**:

```typescript
import { render, screen } from '@testing-library/react'

function ExampleComponent() {
  return <h1>Hello Creator AI</h1>
}

describe('ExampleComponent', () => {
  it('renders heading', () => {
    render(<ExampleComponent />)
    expect(screen.getByText('Hello Creator AI')).toBeInTheDocument()
  })
})
```

### ✅ Validation Commands

```bash
# 모든 테스트 실행
pnpm test

# Watch mode
pnpm test:watch

# Coverage 리포트
pnpm test:coverage
```

### 📦 Dependencies

**필수 패키지**:
- jest
- @testing-library/react
- @testing-library/jest-dom
- jest-environment-jsdom

### 🔗 Blocked By

- TICKET-001

---

## 📊 Epic Summary

**Total Tickets**: 4개
**Estimated Effort**: 8시간
**Priority**: P0 (최고 우선순위, 모든 Epic의 기반)

**Dependencies**:
```
TICKET-001 (Scaffolding)
    ├─→ TICKET-002 (Supabase)
    ├─→ TICKET-003 (Vercel)
    └─→ TICKET-004 (Testing)
```

**Outputs**:
- Next.js 15 프로젝트
- Supabase 연동 완료
- Vercel 배포 파이프라인
- 테스트 프레임워크
