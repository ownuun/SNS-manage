# EPIC-001: 인증 시스템 (10% 비중)

> 회원가입, 로그인, 이메일 인증 - Supabase Auth 연동

---

## TICKET-001: Next.js 프로젝트 스캐폴딩

**Type**: `scaffolding`
**Priority**: `high`
**Estimated Effort**: `2h`

### 목표
Next.js 15 프로젝트 초기 설정 및 필수 라이브러리 설치

### 상세 요구사항
1. Next.js 15 App Router 프로젝트 생성
2. TypeScript, Tailwind CSS, ESLint 설정
3. shadcn/ui 초기화
4. Supabase 클라이언트 설정
5. 환경 변수 템플릿 생성

### 구현 가이드

#### Step 1: 프로젝트 생성
```bash
npx create-next-app@latest creator-ai \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"
```

#### Step 2: 필수 패키지 설치
```bash
cd creator-ai
pnpm install @supabase/supabase-js @supabase/auth-helpers-nextjs
pnpm install zustand react-hook-form @hookform/resolvers zod
pnpm install -D @types/node
```

#### Step 3: shadcn/ui 설정
```bash
npx shadcn-ui@latest init
# components.json 생성됨
```

#### Step 4: 환경 변수 템플릿 (.env.local)
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENAI_API_KEY=your_openai_key
```

### 검증 명령어
```bash
# 개발 서버 시작
pnpm dev

# TypeScript 타입 체크
pnpm type-check

# ESLint 실행
pnpm lint
```

### 산출물 (Outputs)
- `package.json` - 의존성 목록
- `tsconfig.json` - TypeScript 설정
- `tailwind.config.js` - Tailwind CSS 설정
- `components.json` - shadcn/ui 설정
- `.env.local` - 환경 변수 템플릿
- `src/app/layout.tsx` - 루트 레이아웃
- `src/app/page.tsx` - 홈 페이지

### 의존성
- **필요한 외부 서비스**: Supabase 계정 생성
- **차단 티켓**: 없음 (첫 번째 티켓)

### 예상 에러 & 해결책
1. **pnpm: command not found**
   - 해결: `npm install -g pnpm`
2. **Node 버전 오류**
   - 해결: Node.js 18.17.0 이상 설치

### WebSearch 힌트
- 검색어: "Next.js 15 setup guide 2025"
- 도메인: https://nextjs.org/docs
- 공식 문서: https://nextjs.org/docs/getting-started/installation

---

## TICKET-002: Supabase Auth 설정 및 users 테이블 생성

**Type**: `database`
**Priority**: `high`
**Estimated Effort**: `3h`
**Blocked By**: TICKET-001

### 목표
Supabase 프로젝트 설정 및 users 테이블 생성

### 상세 요구사항
1. Supabase 프로젝트 생성
2. users 테이블 생성 (id, email, created_at, updated_at)
3. Supabase Auth 설정
4. Row Level Security (RLS) 정책 설정
5. Next.js에서 Supabase 클라이언트 연동

### ERD 참조
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- RLS 정책
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own data"
ON users
FOR SELECT
USING (auth.uid() = id);
```

### 구현 가이드

#### Step 1: Supabase 프로젝트 생성
1. https://supabase.com/ 접속
2. "New Project" 클릭
3. 프로젝트 이름: "creator-ai"
4. Database Password 설정 (안전하게 보관!)
5. Region: Northeast Asia (Seoul)

#### Step 2: SQL Editor에서 테이블 생성
- Supabase 대시보드 → SQL Editor
- 위 ERD 참조 SQL 실행

#### Step 3: Supabase 클라이언트 설정
```typescript
// src/lib/supabase/client.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const supabase = createClientComponentClient()
```

### TDD 테스트

```typescript
// tests/database/users.test.ts
describe('Users Table', () => {
  test('GIVEN valid email WHEN creating user THEN should succeed', async () => {
    const { data, error } = await supabase.auth.signUp({
      email: 'test@example.com',
      password: 'secure-password-123',
    })
    expect(error).toBeNull()
    expect(data.user?.email).toBe('test@example.com')
  })

  test('GIVEN duplicate email WHEN creating user THEN should fail', async () => {
    await supabase.auth.signUp({ email: 'dup@example.com', password: '123' })
    const { error } = await supabase.auth.signUp({ email: 'dup@example.com', password: '456' })
    expect(error).not.toBeNull()
    expect(error.message).toContain('already registered')
  })
})
```

### 검증 명령어
```bash
# Supabase CLI로 로컬 테스트 (선택사항)
npx supabase start
npx supabase migration up

# 테스트 실행
pnpm test tests/database/users.test.ts
```

### 산출물 (Outputs)
- Supabase 프로젝트 (클라우드)
- `users` 테이블
- `src/lib/supabase/client.ts` - Supabase 클라이언트
- `tests/database/users.test.ts` - 테스트 파일

### 의존성
- **필요한 서비스**: Supabase 계정
- **필요한 티켓**: TICKET-001 (프로젝트 스캐폴딩)

### 예상 에러 & 해결책
1. **Connection refused**
   - 원인: 잘못된 Supabase URL/Key
   - 해결: .env.local에서 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY 확인
2. **RLS policy prevents access**
   - 원인: RLS 정책 설정 오류
   - 해결: SQL Editor에서 정책 확인 및 수정

### WebSearch 힌트
- 검색어: "Supabase Auth Next.js setup 2025"
- 도메인: https://supabase.com/docs
- 공식 가이드: https://supabase.com/docs/guides/auth/auth-helpers/nextjs

---

## TICKET-003: 회원가입 API 및 UI 구현

**Type**: `api` + `ui`
**Priority**: `high`
**Estimated Effort**: `4h`
**Blocked By**: TICKET-002

### 목표
회원가입 기능 구현 (API + UI)

### 상세 요구사항
1. API: POST /api/auth/signup
2. UI: 회원가입 폼 (이메일, 비밀번호, 비밀번호 확인)
3. 폼 유효성 검사 (React Hook Form + Zod)
4. 이메일 인증 플로우
5. 성공 시 프로필 목록 화면으로 리다이렉트

### API 명세

**Endpoint**: `POST /api/auth/signup`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (성공)**:
```json
{
  "success": true,
  "message": "회원가입 성공! 이메일 인증을 확인해주세요.",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

**Response (실패)**:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "이메일 형식이 올바르지 않습니다.",
    "field": "email"
  }
}
```

**Error Codes**:
- `INVALID_INPUT` (400) - 잘못된 입력
- `EMAIL_ALREADY_EXISTS` (409) - 이메일 중복
- `WEAK_PASSWORD` (400) - 비밀번호 약함 (8자 미만)

### 비즈니스 로직 (Pseudocode)

```
FUNCTION handleSignup(email, password):
  1. VALIDATE email format (regex)
  2. VALIDATE password strength (>= 8 characters)
  3. CALL supabase.auth.signUp({ email, password })
  4. IF error:
     - IF error.message contains "already registered":
       RETURN { error: "EMAIL_ALREADY_EXISTS" }
     - ELSE:
       RETURN { error: "INTERNAL_ERROR" }
  5. SEND email verification (Supabase 자동)
  6. RETURN { success: true, user: data.user }
```

### UI 명세 (UX 와이어프레임 참조)

**화면**: `/signup`
**컴포넌트**: `src/app/(auth)/signup/page.tsx`

**UI 플로우**:
1. 사용자: 이메일 입력
2. 사용자: 비밀번호 입력 (8자 이상)
3. 사용자: 비밀번호 확인 입력
4. 사용자: "가입하기" 버튼 클릭
5. 시스템: 유효성 검사
6. 시스템: API 호출
7. 성공 시: "이메일 인증을 확인해주세요" 메시지 표시
8. 사용자: 이메일 확인 → 링크 클릭 → 자동 로그인

**조건부 렌더링**:
- 비밀번호 강도 표시: 약함(빨강), 보통(노랑), 강함(초록)
- 비밀번호 불일치 시: "비밀번호가 일치하지 않습니다" 에러 표시

### 구현 가이드

#### API Route 구현
```typescript
// src/app/api/auth/signup/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })

  // 1. 입력 유효성 검사
  const body = await request.json()
  const validated = signupSchema.safeParse(body)

  if (!validated.success) {
    return NextResponse.json({
      success: false,
      error: { code: 'INVALID_INPUT', message: validated.error.errors[0].message }
    }, { status: 400 })
  }

  // 2. Supabase Auth 회원가입
  const { data, error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    return NextResponse.json({
      success: false,
      error: { code: 'SIGNUP_FAILED', message: error.message }
    }, { status: 400 })
  }

  return NextResponse.json({
    success: true,
    message: '회원가입 성공! 이메일 인증을 확인해주세요.',
    user: { id: data.user!.id, email: data.user!.email }
  })
}
```

#### UI 컴포넌트 구현
```typescript
// src/app/(auth)/signup/page.tsx
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const signupSchema = z.object({
  email: z.string().email({ message: '유효한 이메일을 입력하세요' }),
  password: z.string().min(8, { message: '비밀번호는 8자 이상이어야 합니다' }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다',
  path: ['confirmPassword'],
})

export default function SignupPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: any) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: data.email, password: data.password }),
    })

    const result = await res.json()

    if (result.success) {
      alert(result.message)
      window.location.href = '/login'
    } else {
      alert(result.error.message)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Creator AI</h1>
          <p className="text-gray-600">여러 SNS를 위한 AI 글쓰기</p>
        </div>

        <Input {...register('email')} placeholder="your@email.com" />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message?.toString()}</p>}

        <Input {...register('password')} type="password" placeholder="8자 이상" />
        {errors.password && <p className="text-red-500 text-sm">{errors.password.message?.toString()}</p>}

        <Input {...register('confirmPassword')} type="password" placeholder="비밀번호 다시 입력" />
        {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message?.toString()}</p>}

        <Button type="submit" className="w-full">가입하기</Button>
      </form>
    </div>
  )
}
```

### TDD 테스트

```typescript
// tests/api/auth/signup.test.ts
describe('POST /api/auth/signup', () => {
  test('GIVEN valid email and password WHEN signup THEN should succeed', async () => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'new@example.com', password: 'secure123' }),
    })
    const data = await res.json()

    expect(data.success).toBe(true)
    expect(data.user.email).toBe('new@example.com')
  })

  test('GIVEN weak password WHEN signup THEN should fail', async () => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: '123' }),
    })
    const data = await res.json()

    expect(data.success).toBe(false)
    expect(data.error.code).toBe('INVALID_INPUT')
  })
})
```

### 검증 명령어
```bash
# 테스트 실행
pnpm test tests/api/auth/signup.test.ts

# 개발 서버에서 수동 테스트
pnpm dev
# 브라우저에서 http://localhost:3000/signup 접속
```

### 산출물 (Outputs)
- `src/app/api/auth/signup/route.ts` - API Route
- `src/app/(auth)/signup/page.tsx` - 회원가입 UI
- `tests/api/auth/signup.test.ts` - API 테스트

### 의존성
- **필요한 라이브러리**: react-hook-form, zod, @hookform/resolvers
- **필요한 티켓**: TICKET-002 (Supabase Auth 설정)

### 예상 에러 & 해결책
1. **"User already registered"**
   - 원인: 중복 이메일
   - 해결: 사용자에게 "이미 등록된 이메일입니다" 메시지 표시
2. **CORS 오류**
   - 원인: API Route 설정 오류
   - 해결: Next.js는 자동으로 CORS 처리, 확인 불필요

### WebSearch 힌트
- 검색어: "Next.js Supabase Auth signup 2025"
- 도메인: https://supabase.com/docs
- React Hook Form 가이드: https://react-hook-form.com/get-started

---

## TICKET-004: 로그인 API 및 UI 구현

**Type**: `api` + `ui`
**Priority**: `high`
**Estimated Effort**: `3h`
**Blocked By**: TICKET-003

### 목표
로그인 기능 구현 (API + UI)

### 상세 요구사항
1. API: POST /api/auth/login
2. UI: 로그인 폼 (이메일, 비밀번호)
3. 세션 관리 (JWT 토큰)
4. "비밀번호 찾기" 링크
5. 성공 시 프로필 목록 화면으로 리다이렉트

### API 명세

**Endpoint**: `POST /api/auth/login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (성공)**:
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt-token",
    "expires_at": 1234567890
  }
}
```

**Response (실패)**:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "이메일 또는 비밀번호가 올바르지 않습니다."
  }
}
```

**Error Codes**:
- `INVALID_CREDENTIALS` (401) - 잘못된 로그인 정보
- `EMAIL_NOT_VERIFIED` (403) - 이메일 미인증

### 비즈니스 로직 (Pseudocode)

```
FUNCTION handleLogin(email, password):
  1. VALIDATE email format
  2. CALL supabase.auth.signInWithPassword({ email, password })
  3. IF error:
     - IF error.message contains "Invalid credentials":
       RETURN { error: "INVALID_CREDENTIALS" }
     - IF error.message contains "Email not confirmed":
       RETURN { error: "EMAIL_NOT_VERIFIED" }
  4. SET session cookie (Supabase 자동)
  5. RETURN { success: true, user: data.user, session: data.session }
```

### UI 명세 (UX 와이어프레임 참조)

**화면**: `/login`
**컴포넌트**: `src/app/(auth)/login/page.tsx`

**UI 플로우**:
1. 사용자: 이메일 입력
2. 사용자: 비밀번호 입력
3. 사용자: "로그인" 버튼 클릭
4. 시스템: API 호출
5. 성공 시: 프로필 목록 화면으로 리다이렉트
6. 실패 시: "이메일 또는 비밀번호가 올바르지 않습니다" 에러 표시

**조건부 렌더링**:
- 로그인 실패 시: 에러 메시지 표시
- 이메일 미인증 시: "이메일 인증을 완료해주세요" 메시지

### 구현 가이드

#### API Route 구현
```typescript
// src/app/api/auth/login/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { email, password } = await request.json()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return NextResponse.json({
      success: false,
      error: { code: 'INVALID_CREDENTIALS', message: error.message }
    }, { status: 401 })
  }

  return NextResponse.json({
    success: true,
    user: { id: data.user.id, email: data.user.email },
    session: { access_token: data.session.access_token, expires_at: data.session.expires_at }
  })
}
```

#### UI 컴포넌트 구현
```typescript
// src/app/(auth)/login/page.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const result = await res.json()

    if (result.success) {
      window.location.href = '/profiles'
    } else {
      setError(result.error.message)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-600">Creator AI</h1>
          <p className="text-gray-600 mt-2">여러 SNS를 위한 AI 글쓰기</p>
        </div>

        <Input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-3"
        />

        <Input
          type="password"
          placeholder="비밀번호 입력"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-3"
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button
          type="submit"
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg"
        >
          로그인
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={() => window.location.href = '/signup'}
          className="w-full py-3 rounded-lg"
        >
          회원가입
        </Button>

        <div className="text-center">
          <a href="/forgot-password" className="text-sm text-purple-600 hover:underline">
            비밀번호를 잊으셨나요?
          </a>
        </div>
      </form>
    </div>
  )
}
```

### TDD 테스트

```typescript
// tests/api/auth/login.test.ts
describe('POST /api/auth/login', () => {
  test('GIVEN valid credentials WHEN login THEN should succeed', async () => {
    // 먼저 회원가입
    await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'login@example.com', password: 'secure123' }),
    })

    // 로그인 시도
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'login@example.com', password: 'secure123' }),
    })
    const data = await res.json()

    expect(data.success).toBe(true)
    expect(data.user.email).toBe('login@example.com')
    expect(data.session.access_token).toBeDefined()
  })

  test('GIVEN wrong password WHEN login THEN should fail', async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'login@example.com', password: 'wrong' }),
    })
    const data = await res.json()

    expect(data.success).toBe(false)
    expect(data.error.code).toBe('INVALID_CREDENTIALS')
  })
})
```

### 검증 명령어
```bash
# 테스트 실행
pnpm test tests/api/auth/login.test.ts

# 수동 테스트
pnpm dev
# http://localhost:3000/login 접속
```

### 산출물 (Outputs)
- `src/app/api/auth/login/route.ts` - API Route
- `src/app/(auth)/login/page.tsx` - 로그인 UI
- `tests/api/auth/login.test.ts` - API 테스트

### 의존성
- **필요한 티켓**: TICKET-003 (회원가입)

### 예상 에러 & 해결책
1. **세션 쿠키 설정 안 됨**
   - 원인: Supabase 클라이언트 설정 오류
   - 해결: createRouteHandlerClient에 cookies 전달 확인
2. **리다이렉트 무한 루프**
   - 원인: 로그인 체크 미들웨어 오류
   - 해결: middleware.ts에서 public routes 설정

### WebSearch 힌트
- 검색어: "Next.js Supabase Auth login session management"
- 공식 가이드: https://supabase.com/docs/guides/auth/server-side/nextjs

---

## TICKET-005: 구글 OAuth 로그인 구현

**Type**: `api` + `ui`
**Priority**: `medium`
**Estimated Effort**: `3h`
**Blocked By**: TICKET-004

### 목표
구글 OAuth 로그인 기능 구현

### 상세 요구사항
1. Supabase에서 구글 OAuth 설정
2. 구글 로그인 버튼 추가
3. OAuth 콜백 처리
4. 세션 관리 및 리다이렉트

### 구현 가이드

#### Step 1: Google Cloud Console 설정
1. https://console.cloud.google.com/ 접속
2. 새 프로젝트 생성: "creator-ai"
3. OAuth 동의 화면 설정
4. 사용자 인증 정보 → OAuth 2.0 클라이언트 ID 생성
5. 승인된 리디렉션 URI 추가: `https://[PROJECT_ID].supabase.co/auth/v1/callback`

#### Step 2: Supabase에서 구글 OAuth 활성화
1. Supabase 대시보드 → Authentication → Providers
2. Google 활성화
3. Client ID, Client Secret 입력 (Google Cloud Console에서 복사)

#### Step 3: 로그인 페이지에 구글 버튼 추가
```typescript
// src/app/(auth)/login/page.tsx 수정
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export default function LoginPage() {
  const supabase = createClientComponentClient()

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })

    if (error) {
      alert('구글 로그인 실패: ' + error.message)
    }
  }

  return (
    <div>
      {/* 기존 이메일/비밀번호 폼 */}

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">또는</span>
        </div>
      </div>

      <Button
        type="button"
        onClick={handleGoogleLogin}
        variant="outline"
        className="w-full"
      >
        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
          {/* Google 아이콘 SVG */}
        </svg>
        Google로 로그인
      </Button>
    </div>
  )
}
```

#### Step 4: OAuth 콜백 처리
```typescript
// src/app/auth/callback/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    await supabase.auth.exchangeCodeForSession(code)
  }

  // 프로필 목록 화면으로 리다이렉트
  return NextResponse.redirect(new URL('/profiles', request.url))
}
```

### TDD 테스트

```typescript
// tests/api/auth/oauth.test.ts
describe('Google OAuth Login', () => {
  test('GIVEN Google OAuth WHEN user clicks button THEN should redirect to Google', async () => {
    const supabase = createClientComponentClient()
    const { data } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: 'http://localhost:3000/auth/callback' }
    })

    expect(data.url).toContain('accounts.google.com')
  })
})
```

### 검증 명령어
```bash
# 테스트 실행
pnpm test tests/api/auth/oauth.test.ts

# 수동 테스트
pnpm dev
# http://localhost:3000/login 접속 → "Google로 로그인" 클릭
```

### 산출물 (Outputs)
- `src/app/auth/callback/route.ts` - OAuth 콜백 처리
- `src/app/(auth)/login/page.tsx` - 구글 로그인 버튼 추가
- `tests/api/auth/oauth.test.ts` - OAuth 테스트

### 의존성
- **필요한 서비스**: Google Cloud Console 계정
- **필요한 티켓**: TICKET-004 (로그인 구현)

### 예상 에러 & 해결책
1. **"redirect_uri_mismatch"**
   - 원인: Google Cloud Console에 리디렉션 URI 미등록
   - 해결: 승인된 리디렉션 URI에 Supabase 콜백 URL 추가
2. **세션 생성 실패**
   - 원인: exchangeCodeForSession 실패
   - 해결: code 파라미터 확인 및 Supabase 설정 검토

### WebSearch 힌트
- 검색어: "Supabase Google OAuth setup 2025"
- 공식 가이드: https://supabase.com/docs/guides/auth/social-login/auth-google

---

## TICKET-006: 세션 미들웨어 및 보호된 라우트 설정

**Type**: `api`
**Priority**: `high`
**Estimated Effort**: `2h`
**Blocked By**: TICKET-005

### 목표
로그인하지 않은 사용자가 보호된 페이지에 접근하지 못하도록 미들웨어 설정

### 상세 요구사항
1. Next.js 미들웨어로 세션 확인
2. 비로그인 사용자: /login으로 리다이렉트
3. 로그인 사용자가 /login 접근 시: /profiles로 리다이렉트
4. Public routes 설정 (/, /login, /signup)

### 구현 가이드

#### Step 1: 미들웨어 생성
```typescript
// src/middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const { data: { session } } = await supabase.auth.getSession()

  // Public routes (로그인 불필요)
  const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/auth/callback']
  const isPublicRoute = publicRoutes.some(route => req.nextUrl.pathname.startsWith(route))

  // 로그인하지 않은 사용자가 보호된 페이지 접근 시
  if (!session && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // 로그인한 사용자가 로그인 페이지 접근 시
  if (session && (req.nextUrl.pathname === '/login' || req.nextUrl.pathname === '/signup')) {
    return NextResponse.redirect(new URL('/profiles', req.url))
  }

  return res
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### 비즈니스 로직 (Pseudocode)

```
FUNCTION middleware(request):
  1. GET session from Supabase
  2. DEFINE publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/auth/callback']
  3. CHECK if current path is in publicRoutes

  4. IF no session AND not public route:
     - REDIRECT to /login

  5. IF session exists AND path is /login or /signup:
     - REDIRECT to /profiles

  6. ELSE:
     - ALLOW request to proceed
```

### TDD 테스트

```typescript
// tests/middleware/auth.test.ts
describe('Auth Middleware', () => {
  test('GIVEN no session WHEN accessing /profiles THEN should redirect to /login', async () => {
    const res = await fetch('http://localhost:3000/profiles')
    expect(res.redirected).toBe(true)
    expect(res.url).toContain('/login')
  })

  test('GIVEN valid session WHEN accessing /login THEN should redirect to /profiles', async () => {
    // 먼저 로그인
    await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com', password: 'secure123' }),
    })

    const res = await fetch('http://localhost:3000/login')
    expect(res.redirected).toBe(true)
    expect(res.url).toContain('/profiles')
  })

  test('GIVEN no session WHEN accessing public route / THEN should allow', async () => {
    const res = await fetch('http://localhost:3000/')
    expect(res.ok).toBe(true)
  })
})
```

### 검증 명령어
```bash
# 테스트 실행
pnpm test tests/middleware/auth.test.ts

# 수동 테스트
pnpm dev
# 1. 비로그인 상태에서 http://localhost:3000/profiles 접속 → /login으로 리다이렉트 확인
# 2. 로그인 후 http://localhost:3000/login 접속 → /profiles로 리다이렉트 확인
```

### 산출물 (Outputs)
- `src/middleware.ts` - 인증 미들웨어
- `tests/middleware/auth.test.ts` - 미들웨어 테스트

### 의존성
- **필요한 티켓**: TICKET-005 (OAuth 구현)

### 예상 에러 & 해결책
1. **무한 리다이렉트 루프**
   - 원인: public routes 설정 오류
   - 해결: matcher 및 publicRoutes 배열 확인
2. **세션 읽기 실패**
   - 원인: createMiddlewareClient 설정 오류
   - 해결: req, res 올바르게 전달되었는지 확인

### WebSearch 힌트
- 검색어: "Next.js middleware authentication Supabase 2025"
- 공식 가이드: https://supabase.com/docs/guides/auth/server-side/creating-a-client

---

## Summary

**Epic**: EPIC-001 인증 시스템 (10%)
**총 티켓 수**: 6개

### 티켓 목록
1. **TICKET-001**: Next.js 프로젝트 스캐폴딩 (scaffolding, 2h)
2. **TICKET-002**: Supabase Auth 설정 및 users 테이블 생성 (database, 3h)
3. **TICKET-003**: 회원가입 API 및 UI 구현 (api + ui, 4h)
4. **TICKET-004**: 로그인 API 및 UI 구현 (api + ui, 3h)
5. **TICKET-005**: 구글 OAuth 로그인 구현 (api + ui, 3h)
6. **TICKET-006**: 세션 미들웨어 및 보호된 라우트 설정 (api, 2h)

### 의존성 체인
```
TICKET-001 (스캐폴딩)
    ↓
TICKET-002 (Database)
    ↓
TICKET-003 (회원가입)
    ↓
TICKET-004 (로그인)
    ↓
TICKET-005 (Google OAuth)
    ↓
TICKET-006 (미들웨어)
```

### 예상 총 소요 시간
**17시간** (2.1 개발일 기준)

### 주요 기술 스택
- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase Auth, Supabase Database
- **Forms**: React Hook Form, Zod
- **State**: Zustand
- **Testing**: Jest, React Testing Library

### 구현 순서 권장사항
1. 먼저 TICKET-001~004를 순차적으로 구현하여 기본 인증 시스템 완성
2. TICKET-005 (Google OAuth)는 선택적으로 나중에 구현 가능
3. TICKET-006 (미들웨어)는 반드시 구현하여 보안 강화

### 다음 단계
EPIC-001 완료 후 다음 Epic으로 진행:
- **EPIC-002**: 프로필 관리 (다중 브랜드/페르소나)
- **EPIC-003**: AI 글쓰기 엔진
- **EPIC-004**: SNS 연동 및 발행
