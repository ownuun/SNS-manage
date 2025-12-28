# EPIC-002: 사용자 인증 및 프로필 관리

**Epic ID**: EPIC-002
**Epic Weight**: 20%
**Status**: Ready for Development
**작성일**: 2025-12-29

---

## Epic 개요

### Epic 설명
회원가입/로그인, 프로필 CRUD, 사용자 설정을 포함하는 사용자 인증 및 프로필 관리 시스템 구현

### Epic 목표
- 사용자가 이메일/비밀번호 및 Google OAuth로 회원가입/로그인 가능
- 사용자당 여러 프로필 생성 및 관리 가능 (예: "일상 계정", "전문가 계정")
- 각 프로필은 독립적인 뇌(지식) + 손(말투) 레퍼런스 세트 보유
- Supabase Auth 및 Row Level Security(RLS)를 통한 안전한 데이터 접근

### 관련 문서
- PRD: 섹션 4.1 (프로필 관리 시스템)
- UX Design: 라인 402-510 (Login, Signup, Profile List, Create Profile)
- UI Design Guide: Primary Color #8B5CF6, 버튼 높이 44px/40px, Pretendard 폰트
- TRD: Supabase Auth, Zustand, Next.js 15
- Architecture: 인증 플로우, API 엔드포인트
- ERD: users, profiles 테이블

---

## Epic 구성 티켓

이 Epic은 4개의 티켓으로 구성됩니다:

1. **TICKET-005**: 회원가입/로그인 UI (ui)
2. **TICKET-006**: Supabase Auth 연동 API (api)
3. **TICKET-007**: 프로필 목록 및 생성 UI (ui)
4. **TICKET-008**: 프로필 CRUD API (api)

---

# TICKET-005: 회원가입/로그인 UI

## 티켓 정보

| 항목 | 내용 |
|-----|------|
| **Ticket ID** | TICKET-005 |
| **Type** | ui |
| **Epic** | EPIC-002 |
| **Priority** | High |
| **Estimate** | 8 story points |
| **Assignee** | - |
| **Status** | Ready |

---

## 요구사항 (Requirements)

### 기능 요구사항

#### 로그인 화면 (Login Screen)
- 이메일/비밀번호 입력 필드
- "로그인" 버튼 (Primary)
- "Google로 로그인" 버튼 (Secondary)
- "회원가입" 링크
- "비밀번호 찾기" 링크 (향후)

#### 회원가입 화면 (Signup Screen)
- 이메일 입력 필드 (validation)
- 비밀번호 입력 필드 (최소 8자, 영문+숫자)
- 비밀번호 확인 필드
- "회원가입" 버튼 (Primary)
- "Google로 회원가입" 버튼 (Secondary)
- "로그인" 링크
- 이메일 인증 안내 메시지 (가입 후)

### 디자인 요구사항

#### UI Design Guide 적용
- **Primary Color**: #8B5CF6 (보라) - 주요 버튼
- **Font**: Pretendard (Regular 400, Medium 500, Semibold 600)
- **Button Height**: 44px (모바일), 40px (데스크톱)
- **Border Radius**: 8px (버튼, 입력 필드)
- **Shadow**: md (버튼), focus시 0 0 0 3px rgba(139,92,246,0.1)

#### 입력 필드 스타일
```css
Input:
  - Background: #FFFFFF
  - Border: 1px solid #D1D5DB
  - Border Radius: 8px
  - Padding: 12px
  - Font Size: 16px (Body)
  - Focus: Border #8B5CF6, Shadow 0 0 0 3px rgba(139,92,246,0.1)
```

#### 버튼 스타일
```css
Primary Button (로그인/회원가입):
  - Background: #8B5CF6
  - Text: #FFFFFF
  - Font Weight: 500 (Medium)
  - Height: 44px (mobile), 40px (desktop)
  - Border Radius: 8px
  - Shadow: md, hover시 lg

Secondary Button (Google 로그인):
  - Background: #06B6D4
  - Text: #FFFFFF
  - 나머지 스타일 동일
```

### 기술 요구사항

#### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **State Management**: Zustand (로그인 상태)

#### 컴포넌트 구조
```
src/app/(auth)/
  ├── login/
  │   └── page.tsx          # 로그인 페이지
  ├── signup/
  │   └── page.tsx          # 회원가입 페이지
  └── layout.tsx            # 인증 레이아웃

src/components/auth/
  ├── LoginForm.tsx         # 로그인 폼 컴포넌트
  ├── SignupForm.tsx        # 회원가입 폼 컴포넌트
  └── GoogleAuthButton.tsx  # Google OAuth 버튼
```

---

## 구현 상세 (Implementation Details)

### 1. 로그인 페이지 (`src/app/(auth)/login/page.tsx`)

#### 화면 구성
```tsx
// 참고: UX Design 라인 402-424

<Container maxWidth="400px" centered>
  <Logo />
  <Heading>로그인</Heading>

  <LoginForm>
    <Input
      type="email"
      label="이메일"
      placeholder="your@email.com"
      required
    />
    <Input
      type="password"
      label="비밀번호"
      placeholder="••••••••"
      required
    />

    <Button variant="primary" type="submit">
      로그인
    </Button>

    <Divider>또는</Divider>

    <GoogleAuthButton>
      <GoogleIcon />
      Google로 로그인
    </GoogleAuthButton>

    <Links>
      <Link href="/signup">회원가입</Link>
      <Link href="/reset-password">비밀번호 찾기</Link>
    </Links>
  </LoginForm>
</Container>
```

#### Form Validation (Zod Schema)
```typescript
const loginSchema = z.object({
  email: z.string().email("올바른 이메일을 입력하세요"),
  password: z.string().min(1, "비밀번호를 입력하세요"),
})

type LoginFormData = z.infer<typeof loginSchema>
```

#### State Management (React Hook Form)
```typescript
const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
} = useForm<LoginFormData>({
  resolver: zodResolver(loginSchema),
})
```

#### API 연동
```typescript
const onSubmit = async (data: LoginFormData) => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (response.ok) {
      router.push('/profiles') // 프로필 목록으로 이동
    } else {
      // 에러 처리
      const error = await response.json()
      toast.error(error.message)
    }
  } catch (error) {
    toast.error('로그인 실패')
  }
}
```

---

### 2. 회원가입 페이지 (`src/app/(auth)/signup/page.tsx`)

#### 화면 구성
```tsx
// 참고: UX Design 라인 427-451

<Container maxWidth="400px" centered>
  <Logo />
  <Heading>회원가입</Heading>

  <SignupForm>
    <Input
      type="email"
      label="이메일"
      placeholder="your@email.com"
      required
    />
    <Input
      type="password"
      label="비밀번호"
      placeholder="최소 8자 (영문+숫자)"
      required
    />
    <Input
      type="password"
      label="비밀번호 확인"
      placeholder="비밀번호를 다시 입력하세요"
      required
    />

    <Button variant="primary" type="submit">
      회원가입
    </Button>

    <Divider>또는</Divider>

    <GoogleAuthButton>
      <GoogleIcon />
      Google로 회원가입
    </GoogleAuthButton>

    <Links>
      <Link href="/login">이미 계정이 있나요? 로그인</Link>
    </Links>
  </SignupForm>

  {/* 가입 성공 후 이메일 인증 안내 */}
  {showEmailVerification && (
    <Alert variant="info">
      가입 확인 이메일을 발송했습니다.
      이메일을 확인하고 링크를 클릭해주세요.
    </Alert>
  )}
</Container>
```

#### Form Validation (Zod Schema)
```typescript
const signupSchema = z.object({
  email: z.string().email("올바른 이메일을 입력하세요"),
  password: z
    .string()
    .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
    .regex(/[a-zA-Z]/, "영문을 포함해야 합니다")
    .regex(/[0-9]/, "숫자를 포함해야 합니다"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다",
  path: ["confirmPassword"],
})

type SignupFormData = z.infer<typeof signupSchema>
```

---

### 3. Google OAuth 버튼 컴포넌트

#### GoogleAuthButton.tsx
```tsx
'use client'

import { Button } from '@/components/ui/button'

export function GoogleAuthButton() {
  const handleGoogleLogin = async () => {
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
      })

      const { url } = await response.json()
      window.location.href = url // Google OAuth 페이지로 리다이렉트
    } catch (error) {
      toast.error('Google 로그인 실패')
    }
  }

  return (
    <Button
      variant="secondary"
      onClick={handleGoogleLogin}
      className="w-full"
    >
      <GoogleIcon className="mr-2" />
      Google로 로그인
    </Button>
  )
}
```

---

### 4. 인증 레이아웃 (`src/app/(auth)/layout.tsx`)

#### 레이아웃 구조
```tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-6">
        {children}
      </div>
    </div>
  )
}
```

---

## 테스트 계획 (Testing Plan)

### 1. Unit Tests (Jest)
```typescript
describe('LoginForm', () => {
  it('이메일 형식 검증', () => {
    // email validation 테스트
  })

  it('비밀번호 필수 입력 검증', () => {
    // password required 테스트
  })
})

describe('SignupForm', () => {
  it('비밀번호 최소 8자 검증', () => {
    // password min length 테스트
  })

  it('비밀번호 확인 일치 검증', () => {
    // password confirmation 테스트
  })
})
```

### 2. E2E Tests (Playwright, 향후)
- 로그인 플로우 전체 테스트
- 회원가입 플로우 전체 테스트
- Google OAuth 리다이렉트 테스트

---

## Definition of Done (완료 조건)

- [ ] 로그인 페이지 UI 구현 완료 (`/login`)
- [ ] 회원가입 페이지 UI 구현 완료 (`/signup`)
- [ ] Google OAuth 버튼 구현 완료
- [ ] Form Validation (Zod) 적용 완료
- [ ] React Hook Form 통합 완료
- [ ] UI Design Guide 스타일 100% 적용
- [ ] 모바일/데스크톱 반응형 디자인 확인
- [ ] 에러 메시지 UI 구현 (Toast/Alert)
- [ ] 접근성 (Accessibility) 검증 (키보드 네비게이션, 포커스 스타일)
- [ ] Unit Tests 작성 및 통과
- [ ] 코드 리뷰 완료

---

## 참고 자료

- **UX Design**: 라인 402-424 (Login), 라인 427-451 (Signup)
- **UI Design Guide**: Primary Color #8B5CF6, 버튼/입력 필드 스타일
- **TRD**: React Hook Form, Zod, shadcn/ui
- **shadcn/ui 컴포넌트**: Button, Input, Form
- **Next.js App Router**: https://nextjs.org/docs/app

---

# TICKET-006: Supabase Auth 연동 API

## 티켓 정보

| 항목 | 내용 |
|-----|------|
| **Ticket ID** | TICKET-006 |
| **Type** | api |
| **Epic** | EPIC-002 |
| **Priority** | High |
| **Estimate** | 10 story points |
| **Assignee** | - |
| **Status** | Ready |
| **Dependencies** | TICKET-005 (UI 먼저 구현 권장) |

---

## 요구사항 (Requirements)

### 기능 요구사항

#### 1. 회원가입 API
- 이메일/비밀번호로 새 사용자 생성
- 이메일 인증 메일 자동 발송 (Supabase Auth)
- users 테이블에 사용자 정보 저장

#### 2. 로그인 API
- 이메일/비밀번호 인증
- JWT 토큰 발급 (Supabase Auth)
- 세션 관리 (쿠키 저장)

#### 3. Google OAuth API
- Google OAuth 2.0 연동
- 리다이렉트 URL 생성
- 콜백 처리 및 JWT 발급

#### 4. 로그아웃 API
- JWT 토큰 무효화
- 세션 삭제

### 기술 요구사항

#### Tech Stack
- **Backend**: Next.js API Routes (App Router)
- **Auth Service**: Supabase Auth
- **Database**: Supabase PostgreSQL
- **ORM**: Prisma (users 테이블 접근)

#### API 엔드포인트
```
POST /api/auth/signup          # 회원가입
POST /api/auth/login           # 로그인
POST /api/auth/logout          # 로그아웃
POST /api/auth/google          # Google OAuth (리다이렉트 URL 생성)
GET  /api/auth/google/callback # Google OAuth 콜백
```

---

## 구현 상세 (Implementation Details)

### 1. 회원가입 API (`src/app/api/auth/signup/route.ts`)

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response (Success)
```json
{
  "message": "회원가입 성공. 이메일 인증을 확인해주세요.",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

#### Response (Error)
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "이메일 형식이 올바르지 않습니다.",
    "details": {
      "field": "email"
    }
  }
}
```

#### 구현 코드
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = signupSchema.parse(body)

    const supabase = createRouteHandlerClient({ cookies })

    // Supabase Auth 회원가입
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    })

    if (error) {
      return NextResponse.json(
        {
          error: {
            code: 'AUTH_ERROR',
            message: error.message,
          },
        },
        { status: 400 }
      )
    }

    // users 테이블에 추가 정보 저장 (Supabase Auth trigger로 자동 생성됨)
    return NextResponse.json({
      message: '회원가입 성공. 이메일 인증을 확인해주세요.',
      user: {
        id: data.user?.id,
        email: data.user?.email,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: error.errors[0].message,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: '회원가입 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

---

### 2. 로그인 API (`src/app/api/auth/login/route.ts`)

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response (Success)
```json
{
  "message": "로그인 성공",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt_token",
    "expires_at": 1640000000
  }
}
```

#### 구현 코드
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = loginSchema.parse(body)

    const supabase = createRouteHandlerClient({ cookies })

    // Supabase Auth 로그인
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        {
          error: {
            code: 'AUTH_ERROR',
            message: '이메일 또는 비밀번호가 올바르지 않습니다.',
          },
        },
        { status: 401 }
      )
    }

    return NextResponse.json({
      message: '로그인 성공',
      user: {
        id: data.user?.id,
        email: data.user?.email,
      },
      session: {
        access_token: data.session?.access_token,
        expires_at: data.session?.expires_at,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: error.errors[0].message,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: '로그인 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

---

### 3. Google OAuth API

#### 3.1 Google OAuth 리다이렉트 URL 생성 (`src/app/api/auth/google/route.ts`)

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/google/callback`,
      },
    })

    if (error) {
      return NextResponse.json(
        {
          error: {
            code: 'OAUTH_ERROR',
            message: error.message,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      url: data.url, // Google OAuth 페이지 URL
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Google 로그인 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

#### 3.2 Google OAuth 콜백 처리 (`src/app/api/auth/google/callback/route.ts`)

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })

    // OAuth 코드를 JWT 토큰으로 교환
    await supabase.auth.exchangeCodeForSession(code)
  }

  // 프로필 목록 페이지로 리다이렉트
  return NextResponse.redirect(new URL('/profiles', requestUrl.origin))
}
```

---

### 4. 로그아웃 API (`src/app/api/auth/logout/route.ts`)

#### 구현 코드
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { error } = await supabase.auth.signOut()

    if (error) {
      return NextResponse.json(
        {
          error: {
            code: 'AUTH_ERROR',
            message: error.message,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: '로그아웃 성공',
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: '로그아웃 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

---

### 5. Supabase Client 설정

#### Supabase Client 생성 (`src/lib/supabase/client.ts`)

```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const createClient = () => {
  return createClientComponentClient()
}
```

#### Environment Variables (`.env.local`)

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

### 6. Row Level Security (RLS) 설정

#### users 테이블 RLS 정책

```sql
-- users 테이블은 Supabase Auth가 자동 관리
-- 추가 RLS 정책 필요 시 Supabase Dashboard에서 설정

-- 예시: 사용자는 자기 정보만 조회 가능
CREATE POLICY "Users can view own data"
ON users
FOR SELECT
USING (auth.uid() = id);
```

---

## 데이터베이스 연동

### users 테이블 (Supabase Auth 자동 생성)

```sql
-- Supabase Auth가 자동으로 생성
-- auth.users 테이블 참조

CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS 활성화
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

---

## 보안 고려사항

### 1. 비밀번호 보안
- Supabase Auth가 bcrypt로 자동 해싱
- 최소 8자, 영문+숫자 조합 강제 (프론트엔드 validation)

### 2. JWT 토큰 관리
- 만료 시간: 1시간 (Supabase 기본값)
- Refresh Token: 30일
- HttpOnly 쿠키로 저장 (XSS 방지)

### 3. OAuth 토큰 저장
- access_token을 DB에 저장 시 AES-256 암호화 (향후 SNS 연동 시)

### 4. Rate Limiting
- 로그인 시도: 동일 IP 분당 5회 제한 (Vercel Edge Functions)
- 회원가입: 동일 IP 시간당 3회 제한

---

## 에러 처리 표준

### Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "사용자 친화적 메시지",
    "details": {
      "field": "field_name",
      "constraint": "validation_rule"
    }
  }
}
```

### Error Codes

| Code | HTTP Status | 설명 |
|------|-------------|------|
| INVALID_INPUT | 400 | 입력 데이터 검증 실패 |
| AUTH_ERROR | 401 | 인증 실패 (잘못된 이메일/비밀번호) |
| UNAUTHORIZED | 401 | 인증 토큰 없음 |
| RATE_LIMIT_EXCEEDED | 429 | API 호출 제한 초과 |
| INTERNAL_ERROR | 500 | 서버 내부 오류 |

---

## 테스트 계획 (Testing Plan)

### 1. Unit Tests (Jest)

```typescript
describe('POST /api/auth/signup', () => {
  it('성공: 이메일/비밀번호로 회원가입', async () => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    })

    expect(response.status).toBe(200)
    expect(response.json()).toHaveProperty('user')
  })

  it('실패: 이메일 형식 오류', async () => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'invalid-email',
        password: 'password123',
      }),
    })

    expect(response.status).toBe(400)
    expect(response.json()).toHaveProperty('error.code', 'INVALID_INPUT')
  })
})

describe('POST /api/auth/login', () => {
  it('성공: 로그인 및 JWT 발급', async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    })

    expect(response.status).toBe(200)
    expect(response.json()).toHaveProperty('session.access_token')
  })

  it('실패: 잘못된 비밀번호', async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'wrong-password',
      }),
    })

    expect(response.status).toBe(401)
  })
})
```

### 2. Integration Tests

- Supabase Auth와의 연동 테스트
- 이메일 인증 플로우 테스트
- Google OAuth 리다이렉트 테스트

---

## Definition of Done (완료 조건)

- [ ] 회원가입 API 구현 완료 (`POST /api/auth/signup`)
- [ ] 로그인 API 구현 완료 (`POST /api/auth/login`)
- [ ] 로그아웃 API 구현 완료 (`POST /api/auth/logout`)
- [ ] Google OAuth API 구현 완료 (리다이렉트 + 콜백)
- [ ] Supabase Auth 연동 완료
- [ ] users 테이블 RLS 정책 설정 완료
- [ ] JWT 토큰 발급 및 세션 관리 확인
- [ ] Input Validation (Zod) 적용 완료
- [ ] Error Handling 표준 적용 완료
- [ ] Unit Tests 작성 및 통과
- [ ] API 문서화 (Swagger/OpenAPI, 선택사항)
- [ ] 코드 리뷰 완료

---

## 참고 자료

- **Architecture**: 인증 플로우 (라인 212-231), API 엔드포인트 (라인 337-343)
- **TRD**: Supabase Auth, Next.js API Routes
- **ERD**: users 테이블
- **Supabase Auth Docs**: https://supabase.com/docs/guides/auth
- **Next.js API Routes**: https://nextjs.org/docs/app/building-your-application/routing/route-handlers

---

# TICKET-007: 프로필 목록 및 생성 UI

## 티켓 정보

| 항목 | 내용 |
|-----|------|
| **Ticket ID** | TICKET-007 |
| **Type** | ui |
| **Epic** | EPIC-002 |
| **Priority** | High |
| **Estimate** | 10 story points |
| **Assignee** | - |
| **Status** | Ready |
| **Dependencies** | TICKET-005, TICKET-006 (인증 완료 후) |

---

## 요구사항 (Requirements)

### 기능 요구사항

#### 프로필 목록 (Profile List)
- 사용자가 생성한 모든 프로필 표시 (카드 형식)
- 각 프로필 카드에 표시할 정보:
  - 프로필 이름 (예: "일상 계정", "전문가 계정")
  - 프로필 설명 (선택사항)
  - 생성일
  - 뇌 레퍼런스 개수
  - 손 레퍼런스 개수
- "프로필 생성" 버튼 (Primary)
- 프로필 클릭 시 → 글쓰기 화면으로 이동 (향후)
- 프로필 편집/삭제 버튼 (각 카드 우측 상단)

#### 프로필 생성 모달 (Create Profile Modal)
- 프로필 이름 입력 필드 (필수)
- 프로필 설명 입력 필드 (선택사항)
- "생성" 버튼 (Primary)
- "취소" 버튼 (Outline)

### 디자인 요구사항

#### UI Design Guide 적용
- **Primary Color**: #8B5CF6 (보라) - 주요 버튼, 활성 상태
- **Card Style**: Background #F9FAFB, Border 1px solid #E5E7EB, Border Radius 8px, Shadow sm
- **Font**: Pretendard (Semibold 600 for 제목, Regular 400 for 본문)
- **Button**: 높이 44px (모바일), 40px (데스크톱)

#### 프로필 카드 스타일
```css
Card:
  - Background: #FFFFFF
  - Border: 1px solid #E5E7EB
  - Border Radius: 8px
  - Padding: 16px
  - Shadow: sm
  - Hover: Shadow md, Border #8B5CF6 (subtle)

Card Header:
  - Profile Name: Font Size 20px (H4), Font Weight 600 (Semibold), Color #111827
  - Description: Font Size 14px (Body Small), Color #6B7280

Card Footer:
  - Reference Count: Font Size 12px (Caption), Color #9CA3AF
  - Icon + Text (뇌 3개, 손 2개)
```

### 기술 요구사항

#### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **UI Library**: shadcn/ui (Card, Button, Dialog, Input)
- **Styling**: Tailwind CSS
- **State Management**: Zustand (프로필 목록 관리)
- **Data Fetching**: SWR (캐싱 및 자동 갱신)

#### 컴포넌트 구조
```
src/app/(dashboard)/
  └── profiles/
      └── page.tsx              # 프로필 목록 페이지

src/components/profiles/
  ├── ProfileList.tsx           # 프로필 목록 컨테이너
  ├── ProfileCard.tsx           # 프로필 카드 컴포넌트
  ├── CreateProfileModal.tsx    # 프로필 생성 모달
  └── DeleteProfileDialog.tsx   # 프로필 삭제 확인 다이얼로그
```

---

## 구현 상세 (Implementation Details)

### 1. 프로필 목록 페이지 (`src/app/(dashboard)/profiles/page.tsx`)

#### 화면 구성
```tsx
// 참고: UX Design 라인 454-493

'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { ProfileList } from '@/components/profiles/ProfileList'
import { CreateProfileModal } from '@/components/profiles/CreateProfileModal'
import { Button } from '@/components/ui/button'

export default function ProfilesPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // SWR로 프로필 목록 조회 (자동 캐싱 + 갱신)
  const { data: profiles, mutate } = useSWR('/api/profiles', fetcher)

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">프로필</h1>
          <p className="text-gray-600 mt-1">
            용도별로 여러 프로필을 생성하고 관리하세요
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
        >
          + 프로필 생성
        </Button>
      </header>

      {profiles?.length === 0 ? (
        <EmptyState onCreateClick={() => setIsCreateModalOpen(true)} />
      ) : (
        <ProfileList profiles={profiles} onUpdate={mutate} />
      )}

      <CreateProfileModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={mutate} // 생성 후 목록 자동 갱신
      />
    </div>
  )
}
```

---

### 2. 프로필 카드 컴포넌트 (`src/components/profiles/ProfileCard.tsx`)

#### 카드 구성
```tsx
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MoreVertical, Brain, Hand } from 'lucide-react'

interface ProfileCardProps {
  profile: {
    id: string
    name: string
    description?: string
    created_at: string
    brain_count: number
    hand_count: number
  }
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function ProfileCard({ profile, onEdit, onDelete }: ProfileCardProps) {
  return (
    <Card className="hover:border-purple-500 transition-all cursor-pointer">
      <CardHeader className="flex flex-row items-start justify-between">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">
            {profile.name}
          </h3>
          {profile.description && (
            <p className="text-sm text-gray-600 mt-1">
              {profile.description}
            </p>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(profile.id)}>
              편집
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(profile.id)}
              className="text-red-600"
            >
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardFooter className="flex gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <Brain className="h-4 w-4" />
          <span>뇌 {profile.brain_count}개</span>
        </div>
        <div className="flex items-center gap-1">
          <Hand className="h-4 w-4" />
          <span>손 {profile.hand_count}개</span>
        </div>
        <div className="ml-auto text-xs text-gray-400">
          {formatDate(profile.created_at)}
        </div>
      </CardFooter>
    </Card>
  )
}
```

---

### 3. 프로필 목록 컴포넌트 (`src/components/profiles/ProfileList.tsx`)

#### 그리드 레이아웃
```tsx
import { ProfileCard } from './ProfileCard'

interface ProfileListProps {
  profiles: Profile[]
  onUpdate: () => void
}

export function ProfileList({ profiles, onUpdate }: ProfileListProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null)

  const handleDelete = (id: string) => {
    setSelectedProfileId(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!selectedProfileId) return

    const response = await fetch(`/api/profiles/${selectedProfileId}`, {
      method: 'DELETE',
    })

    if (response.ok) {
      toast.success('프로필이 삭제되었습니다')
      onUpdate() // 목록 갱신
      setDeleteDialogOpen(false)
    } else {
      toast.error('삭제 실패')
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            onEdit={(id) => router.push(`/profiles/${id}/edit`)}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <DeleteProfileDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
      />
    </>
  )
}
```

---

### 4. 프로필 생성 모달 (`src/components/profiles/CreateProfileModal.tsx`)

#### 모달 구성
```tsx
// 참고: UX Design 라인 496-510

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const createProfileSchema = z.object({
  name: z.string().min(1, '프로필 이름을 입력하세요').max(50),
  description: z.string().max(200).optional(),
})

type CreateProfileFormData = z.infer<typeof createProfileSchema>

interface CreateProfileModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export function CreateProfileModal({ open, onClose, onSuccess }: CreateProfileModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateProfileFormData>({
    resolver: zodResolver(createProfileSchema),
  })

  const onSubmit = async (data: CreateProfileFormData) => {
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        toast.success('프로필이 생성되었습니다')
        reset()
        onSuccess() // 목록 갱신
        onClose()
      } else {
        const error = await response.json()
        toast.error(error.message)
      }
    } catch (error) {
      toast.error('프로필 생성 실패')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 프로필 생성</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              프로필 이름 *
            </label>
            <Input
              {...register('name')}
              placeholder="예: 일상 계정, 전문가 계정"
              error={errors.name?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              설명 (선택사항)
            </label>
            <Textarea
              {...register('description')}
              placeholder="이 프로필에 대한 설명을 입력하세요"
              rows={3}
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? '생성 중...' : '생성'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

---

### 5. Empty State (프로필 없을 때)

```tsx
import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  onCreateClick: () => void
}

export function EmptyState({ onCreateClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <FileText className="h-16 w-16 text-gray-300 mb-4" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        프로필이 없습니다
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        첫 번째 프로필을 생성하고 AI 글쓰기를 시작하세요
      </p>
      <Button variant="primary" onClick={onCreateClick}>
        + 프로필 생성
      </Button>
    </div>
  )
}
```

---

### 6. Zustand Store (프로필 상태 관리)

```typescript
// src/store/profileStore.ts

import { create } from 'zustand'

interface Profile {
  id: string
  name: string
  description?: string
  created_at: string
  brain_count: number
  hand_count: number
}

interface ProfileStore {
  profiles: Profile[]
  selectedProfileId: string | null
  setProfiles: (profiles: Profile[]) => void
  setSelectedProfile: (id: string) => void
  addProfile: (profile: Profile) => void
  removeProfile: (id: string) => void
}

export const useProfileStore = create<ProfileStore>((set) => ({
  profiles: [],
  selectedProfileId: null,

  setProfiles: (profiles) => set({ profiles }),

  setSelectedProfile: (id) => set({ selectedProfileId: id }),

  addProfile: (profile) =>
    set((state) => ({ profiles: [...state.profiles, profile] })),

  removeProfile: (id) =>
    set((state) => ({
      profiles: state.profiles.filter((p) => p.id !== id),
    })),
}))
```

---

## 반응형 디자인

### Breakpoints (Tailwind CSS)
```css
Mobile (< 640px):   1 column grid
Tablet (640-1024px): 2 columns grid
Desktop (> 1024px):  3 columns grid
```

### 모바일 최적화
- 카드 패딩: 모바일 12px, 데스크톱 16px
- 버튼 높이: 모바일 44px (터치 영역)
- 모달: 모바일에서 전체 화면 (fullscreen)

---

## 접근성 (Accessibility)

### 키보드 네비게이션
- Tab: 프로필 카드 간 이동
- Enter: 프로필 선택
- Escape: 모달 닫기

### 스크린 리더
- 프로필 카드에 aria-label 추가
- 버튼에 명확한 설명 텍스트

---

## 테스트 계획 (Testing Plan)

### 1. Unit Tests (Jest)

```typescript
describe('ProfileCard', () => {
  it('프로필 정보를 올바르게 표시', () => {
    const profile = {
      id: '1',
      name: '일상 계정',
      description: '일상 SNS용',
      brain_count: 3,
      hand_count: 2,
    }

    render(<ProfileCard profile={profile} />)

    expect(screen.getByText('일상 계정')).toBeInTheDocument()
    expect(screen.getByText('뇌 3개')).toBeInTheDocument()
  })
})

describe('CreateProfileModal', () => {
  it('프로필 이름 필수 입력 검증', async () => {
    render(<CreateProfileModal open={true} />)

    fireEvent.click(screen.getByText('생성'))

    expect(await screen.findByText('프로필 이름을 입력하세요')).toBeInTheDocument()
  })
})
```

### 2. E2E Tests (Playwright, 향후)
- 프로필 생성 플로우
- 프로필 삭제 플로우
- 빈 상태 → 첫 프로필 생성

---

## Definition of Done (완료 조건)

- [ ] 프로필 목록 페이지 구현 완료 (`/profiles`)
- [ ] 프로필 카드 컴포넌트 구현 완료
- [ ] 프로필 생성 모달 구현 완료
- [ ] 프로필 삭제 확인 다이얼로그 구현 완료
- [ ] Empty State 구현 완료
- [ ] SWR 데이터 페칭 적용 완료
- [ ] Zustand 상태 관리 적용 완료
- [ ] UI Design Guide 스타일 100% 적용
- [ ] 반응형 디자인 확인 (모바일/태블릿/데스크톱)
- [ ] 접근성 검증 (키보드 네비게이션, 스크린 리더)
- [ ] Unit Tests 작성 및 통과
- [ ] 코드 리뷰 완료

---

## 참고 자료

- **UX Design**: 라인 454-493 (Profile List), 라인 496-510 (Create Profile)
- **UI Design Guide**: Card 스타일, 버튼 스타일
- **TRD**: SWR, Zustand, shadcn/ui
- **shadcn/ui 컴포넌트**: Card, Dialog, DropdownMenu
- **SWR Docs**: https://swr.vercel.app/

---

# TICKET-008: 프로필 CRUD API

## 티켓 정보

| 항목 | 내용 |
|-----|------|
| **Ticket ID** | TICKET-008 |
| **Type** | api |
| **Epic** | EPIC-002 |
| **Priority** | High |
| **Estimate** | 8 story points |
| **Assignee** | - |
| **Status** | Ready |
| **Dependencies** | TICKET-006 (Auth API 완료 후) |

---

## 요구사항 (Requirements)

### 기능 요구사항

#### 1. 프로필 목록 조회 (GET /api/profiles)
- 현재 로그인한 사용자의 모든 프로필 반환
- 각 프로필의 뇌/손 레퍼런스 개수 포함
- 생성일 기준 내림차순 정렬

#### 2. 프로필 상세 조회 (GET /api/profiles/:id)
- 특정 프로필의 상세 정보 반환
- 권한 검증 (본인 프로필만 조회 가능)

#### 3. 프로필 생성 (POST /api/profiles)
- 새 프로필 생성
- 프로필 이름 필수, 설명 선택사항

#### 4. 프로필 수정 (PUT /api/profiles/:id)
- 프로필 이름/설명 수정
- 권한 검증 (본인 프로필만 수정 가능)

#### 5. 프로필 삭제 (DELETE /api/profiles/:id)
- 프로필 및 연결된 모든 레퍼런스 삭제 (Cascade)
- 권한 검증 (본인 프로필만 삭제 가능)

### 기술 요구사항

#### Tech Stack
- **Backend**: Next.js API Routes (App Router)
- **Database**: Supabase PostgreSQL
- **ORM**: Prisma
- **Auth**: Supabase Auth (JWT 토큰 검증)
- **Validation**: Zod

#### API 엔드포인트
```
GET    /api/profiles          # 프로필 목록 조회
POST   /api/profiles          # 프로필 생성
GET    /api/profiles/:id      # 프로필 상세 조회
PUT    /api/profiles/:id      # 프로필 수정
DELETE /api/profiles/:id      # 프로필 삭제
```

---

## 데이터베이스 스키마

### profiles 테이블

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  description VARCHAR(200),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);

-- RLS 정책
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profiles"
ON profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profiles"
ON profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profiles"
ON profiles
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profiles"
ON profiles
FOR DELETE
USING (auth.uid() = user_id);
```

---

## 구현 상세 (Implementation Details)

### 1. 프로필 목록 조회 (`src/app/api/profiles/route.ts`)

#### GET /api/profiles

##### Response (Success)
```json
{
  "profiles": [
    {
      "id": "uuid",
      "name": "일상 계정",
      "description": "일상 SNS용",
      "brain_count": 3,
      "hand_count": 2,
      "created_at": "2025-12-29T00:00:00Z"
    }
  ]
}
```

##### 구현 코드
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // JWT 토큰 검증
    const { data: { session }, error: authError } = await supabase.auth.getSession()

    if (authError || !session) {
      return NextResponse.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: '로그인이 필요합니다.',
          },
        },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Prisma로 프로필 목록 조회 (뇌/손 레퍼런스 개수 포함)
    const profiles = await prisma.profile.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      include: {
        _count: {
          select: {
            brain_references: true,
            hand_references: true,
          },
        },
      },
    })

    // 응답 데이터 변환
    const formattedProfiles = profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      description: profile.description,
      brain_count: profile._count.brain_references,
      hand_count: profile._count.hand_references,
      created_at: profile.created_at,
    }))

    return NextResponse.json({
      profiles: formattedProfiles,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: '프로필 목록 조회 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

---

### 2. 프로필 생성 (`src/app/api/profiles/route.ts`)

#### POST /api/profiles

##### Request Body
```json
{
  "name": "일상 계정",
  "description": "일상 SNS용 프로필"
}
```

##### Response (Success)
```json
{
  "message": "프로필이 생성되었습니다",
  "profile": {
    "id": "uuid",
    "name": "일상 계정",
    "description": "일상 SNS용 프로필",
    "created_at": "2025-12-29T00:00:00Z"
  }
}
```

##### 구현 코드
```typescript
import { z } from 'zod'

const createProfileSchema = z.object({
  name: z.string().min(1, '프로필 이름을 입력하세요').max(50),
  description: z.string().max(200).optional(),
})

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // JWT 토큰 검증
    const { data: { session }, error: authError } = await supabase.auth.getSession()

    if (authError || !session) {
      return NextResponse.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: '로그인이 필요합니다.',
          },
        },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const body = await request.json()
    const { name, description } = createProfileSchema.parse(body)

    // Prisma로 프로필 생성
    const profile = await prisma.profile.create({
      data: {
        user_id: userId,
        name,
        description,
      },
    })

    return NextResponse.json({
      message: '프로필이 생성되었습니다',
      profile: {
        id: profile.id,
        name: profile.name,
        description: profile.description,
        created_at: profile.created_at,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: error.errors[0].message,
          },
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: '프로필 생성 중 오류가 발생했습니다.',
        },
      },
      { status: 500 }
    )
  }
}
```

---

### 3. 프로필 상세 조회 (`src/app/api/profiles/[id]/route.ts`)

#### GET /api/profiles/:id

##### Response (Success)
```json
{
  "profile": {
    "id": "uuid",
    "name": "일상 계정",
    "description": "일상 SNS용",
    "brain_count": 3,
    "hand_count": 2,
    "created_at": "2025-12-29T00:00:00Z",
    "updated_at": "2025-12-29T00:00:00Z"
  }
}
```

##### 구현 코드
```typescript
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // JWT 토큰 검증
    const { data: { session }, error: authError } = await supabase.auth.getSession()

    if (authError || !session) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const profileId = params.id

    // Prisma로 프로필 조회 (권한 검증 포함)
    const profile = await prisma.profile.findFirst({
      where: {
        id: profileId,
        user_id: userId, // 본인 프로필만 조회 가능
      },
      include: {
        _count: {
          select: {
            brain_references: true,
            hand_references: true,
          },
        },
      },
    })

    if (!profile) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: '프로필을 찾을 수 없습니다.' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      profile: {
        id: profile.id,
        name: profile.name,
        description: profile.description,
        brain_count: profile._count.brain_references,
        hand_count: profile._count.hand_references,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: '오류가 발생했습니다.' } },
      { status: 500 }
    )
  }
}
```

---

### 4. 프로필 수정 (`src/app/api/profiles/[id]/route.ts`)

#### PUT /api/profiles/:id

##### Request Body
```json
{
  "name": "전문가 계정",
  "description": "전문 분야용 프로필"
}
```

##### 구현 코드
```typescript
const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().max(200).optional(),
})

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { data: { session }, error: authError } = await supabase.auth.getSession()

    if (authError || !session) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const profileId = params.id
    const body = await request.json()
    const updateData = updateProfileSchema.parse(body)

    // 권한 검증
    const existingProfile = await prisma.profile.findFirst({
      where: { id: profileId, user_id: userId },
    })

    if (!existingProfile) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: '프로필을 찾을 수 없습니다.' } },
        { status: 404 }
      )
    }

    // 프로필 수정
    const updatedProfile = await prisma.profile.update({
      where: { id: profileId },
      data: {
        ...updateData,
        updated_at: new Date(),
      },
    })

    return NextResponse.json({
      message: '프로필이 수정되었습니다',
      profile: updatedProfile,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: error.errors[0].message } },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: '오류가 발생했습니다.' } },
      { status: 500 }
    )
  }
}
```

---

### 5. 프로필 삭제 (`src/app/api/profiles/[id]/route.ts`)

#### DELETE /api/profiles/:id

##### Response (Success)
```json
{
  "message": "프로필이 삭제되었습니다"
}
```

##### 구현 코드
```typescript
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { data: { session }, error: authError } = await supabase.auth.getSession()

    if (authError || !session) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const profileId = params.id

    // 권한 검증
    const existingProfile = await prisma.profile.findFirst({
      where: { id: profileId, user_id: userId },
    })

    if (!existingProfile) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: '프로필을 찾을 수 없습니다.' } },
        { status: 404 }
      )
    }

    // 프로필 삭제 (Cascade: 연결된 brain_references, hand_references도 자동 삭제)
    await prisma.profile.delete({
      where: { id: profileId },
    })

    return NextResponse.json({
      message: '프로필이 삭제되었습니다',
    })
  } catch (error) {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: '삭제 중 오류가 발생했습니다.' } },
      { status: 500 }
    )
  }
}
```

---

## Prisma 스키마

### schema.prisma

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Profile {
  id          String   @id @default(uuid()) @db.Uuid
  user_id     String   @db.Uuid
  name        String   @db.VarChar(50)
  description String?  @db.VarChar(200)
  created_at  DateTime @default(now()) @db.Timestamptz
  updated_at  DateTime @updatedAt @db.Timestamptz

  brain_references BrainReference[]
  hand_references  HandReference[]
  generated_posts  GeneratedPost[]

  @@index([user_id])
  @@index([created_at(sort: Desc)])
  @@map("profiles")
}

model BrainReference {
  id         String   @id @default(uuid()) @db.Uuid
  profile_id String   @db.Uuid
  label      String   @db.VarChar(100)
  content    String   @db.Text
  embedding  Unsupported("vector(1536)")? // pgvector
  created_at DateTime @default(now()) @db.Timestamptz

  profile Profile @relation(fields: [profile_id], references: [id], onDelete: Cascade)

  @@index([profile_id])
  @@map("brain_references")
}

model HandReference {
  id         String   @id @default(uuid()) @db.Uuid
  profile_id String   @db.Uuid
  label      String   @db.VarChar(100)
  content    String   @db.Text
  embedding  Unsupported("vector(1536)")? // pgvector
  created_at DateTime @default(now()) @db.Timestamptz

  profile Profile @relation(fields: [profile_id], references: [id], onDelete: Cascade)

  @@index([profile_id])
  @@map("hand_references")
}

model GeneratedPost {
  id         String   @id @default(uuid()) @db.Uuid
  user_id    String   @db.Uuid
  profile_id String   @db.Uuid
  topic      String   @db.Text
  platform   String   @db.VarChar(50)
  content    String   @db.Text
  metadata   Json?
  posted     Boolean  @default(false)
  created_at DateTime @default(now()) @db.Timestamptz

  profile Profile @relation(fields: [profile_id], references: [id], onDelete: Cascade)

  @@index([user_id])
  @@index([profile_id])
  @@index([created_at(sort: Desc)])
  @@map("generated_posts")
}
```

---

## 보안 고려사항

### 1. 권한 검증 (Authorization)
- 모든 API에서 JWT 토큰 검증
- Row Level Security (RLS)로 사용자는 자기 프로필만 CRUD 가능

### 2. Input Validation
- Zod 스키마로 모든 입력 데이터 검증
- 프로필 이름: 최대 50자
- 설명: 최대 200자

### 3. SQL Injection 방지
- Prisma ORM 사용으로 자동 방어

### 4. Rate Limiting
- 프로필 생성: 사용자당 시간당 10개 제한
- 프로필 삭제: 사용자당 시간당 5개 제한

---

## 테스트 계획 (Testing Plan)

### 1. Unit Tests (Jest)

```typescript
describe('GET /api/profiles', () => {
  it('로그인한 사용자의 프로필 목록 반환', async () => {
    const response = await fetch('/api/profiles', {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.json()).toHaveProperty('profiles')
  })

  it('미인증 사용자는 401 에러', async () => {
    const response = await fetch('/api/profiles')

    expect(response.status).toBe(401)
  })
})

describe('POST /api/profiles', () => {
  it('프로필 생성 성공', async () => {
    const response = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${validToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: '일상 계정',
        description: '일상 SNS용',
      }),
    })

    expect(response.status).toBe(200)
    expect(response.json()).toHaveProperty('profile.id')
  })

  it('프로필 이름 없으면 400 에러', async () => {
    const response = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${validToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: '설명만 있음',
      }),
    })

    expect(response.status).toBe(400)
  })
})

describe('DELETE /api/profiles/:id', () => {
  it('본인 프로필 삭제 성공', async () => {
    const response = await fetch(`/api/profiles/${profileId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    })

    expect(response.status).toBe(200)
  })

  it('다른 사용자 프로필 삭제 시도 시 404', async () => {
    const response = await fetch(`/api/profiles/${otherUserProfileId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    })

    expect(response.status).toBe(404)
  })
})
```

### 2. Integration Tests
- Prisma + Supabase 연동 테스트
- Cascade 삭제 동작 확인 (프로필 삭제 시 레퍼런스도 삭제)

---

## Definition of Done (완료 조건)

- [ ] 프로필 목록 조회 API 구현 완료 (`GET /api/profiles`)
- [ ] 프로필 생성 API 구현 완료 (`POST /api/profiles`)
- [ ] 프로필 상세 조회 API 구현 완료 (`GET /api/profiles/:id`)
- [ ] 프로필 수정 API 구현 완료 (`PUT /api/profiles/:id`)
- [ ] 프로필 삭제 API 구현 완료 (`DELETE /api/profiles/:id`)
- [ ] Prisma 스키마 작성 및 마이그레이션 완료
- [ ] Supabase RLS 정책 설정 완료
- [ ] JWT 토큰 검증 로직 적용
- [ ] Input Validation (Zod) 적용
- [ ] Error Handling 표준 적용
- [ ] Unit Tests 작성 및 통과
- [ ] API 문서화 (Swagger/OpenAPI, 선택사항)
- [ ] 코드 리뷰 완료

---

## 참고 자료

- **Architecture**: API 엔드포인트 (라인 345-352), 데이터베이스 테이블 (라인 452-458)
- **ERD**: profiles 테이블, brain_references, hand_references 관계
- **TRD**: Prisma, Supabase PostgreSQL
- **Prisma Docs**: https://www.prisma.io/docs
- **Supabase RLS**: https://supabase.com/docs/guides/auth/row-level-security

---

# Epic 완료 조건 (Overall Definition of Done)

## Epic-level 체크리스트

- [ ] 모든 4개 티켓 완료 (TICKET-005, 006, 007, 008)
- [ ] 회원가입 → 로그인 → 프로필 생성 → 프로필 목록 조회 전체 플로우 테스트 통과
- [ ] Supabase Auth 연동 완료 및 검증
- [ ] profiles 테이블 RLS 정책 활성화 및 검증
- [ ] UI Design Guide 100% 준수 확인
- [ ] 모바일/데스크톱 반응형 디자인 확인
- [ ] 접근성 (Accessibility) 검증 완료
- [ ] 모든 Unit Tests 통과
- [ ] E2E 테스트 통과 (선택사항)
- [ ] 코드 리뷰 및 QA 완료
- [ ] 프로덕션 배포 준비 완료

---

**Epic 문서 버전**: 1.0
**최종 작성일**: 2025-12-29
**다음 Epic**: EPIC-003 (뇌/손 레퍼런스 관리)
