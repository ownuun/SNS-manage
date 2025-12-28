# EPIC-002: 사용자 인증 시스템 (15% 비중)

> Supabase Auth를 활용한 회원가입/로그인 시스템 구축

**참조**:
- PRD.md 라인 216-227 (초기 세팅 - 회원가입/로그인)
- UX.md 라인 401-424 (Login/Signup 화면)

---

## TICKET-005: Supabase Auth 설정 및 기본 인증 플로우

**Type**: `auth`
**Priority**: P0
**Estimated Effort**: 4시간

### 📋 Description

Supabase Auth 설정, 이메일/비밀번호 인증 구현

**참조**:
- Architecture.md 라인 133-143 (Authentication Service)
- TRD.md 라인 109-116 (인증 방식)

### 🎯 Acceptance Criteria

- [x] Supabase Auth 설정 완료
- [x] 회원가입 API 구현
- [x] 로그인 API 구현
- [x] 로그아웃 API 구현
- [x] 세션 관리 구현

### 🔧 Implementation Details

#### 1. Supabase Auth 설정

**Supabase Dashboard** → Authentication → Settings:
- Enable Email Provider
- Email Templates 설정 (Confirm signup, Reset password)
- Site URL: `http://localhost:3000` (개발), `https://creator-ai.com` (프로덕션)
- Redirect URLs: `http://localhost:3000/auth/callback`

#### 2. Auth API 엔드포인트

**src/app/api/auth/signup/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = signupSchema.parse(body)

    const supabase = createClient()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${request.nextUrl.origin}/auth/callback`,
      },
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: '회원가입 성공! 이메일을 확인해주세요.',
      user: data.user,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: '회원가입 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
```

**src/app/api/auth/login/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = loginSchema.parse(body)

    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: '이메일 또는 비밀번호가 올바르지 않습니다.' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      message: '로그인 성공!',
      user: data.user,
      session: data.session,
    })
  } catch (error) {
    return NextResponse.json(
      { error: '로그인 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
```

**src/app/api/auth/logout/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
  const supabase = createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }

  return NextResponse.json({ message: '로그아웃 성공!' })
}
```

#### 3. Auth Callback 처리

**src/app/auth/callback/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  // 프로필 목록 화면으로 리다이렉트
  return NextResponse.redirect(`${requestUrl.origin}/profiles`)
}
```

#### 4. 세션 관리 Middleware

**src/middleware.ts**:

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  await supabase.auth.getUser()

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### 🧪 TDD Tests

**src/__tests__/auth.test.ts**:

```typescript
describe('Authentication API', () => {
  describe('POST /api/auth/signup', () => {
    it('should create a new user with valid credentials', async () => {
      const res = await fetch('http://localhost:3000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.user).toBeDefined()
    })

    it('should reject weak password', async () => {
      const res = await fetch('http://localhost:3000/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test@example.com',
          password: '123',
        }),
      })

      expect(res.status).toBe(400)
    })
  })

  describe('POST /api/auth/login', () => {
    it('should log in with correct credentials', async () => {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.session).toBeDefined()
    })
  })
})
```

### ⚠️ Possible Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `Email not confirmed` | 이메일 인증 안 함 | 이메일 확인 링크 클릭 |
| `Invalid credentials` | 잘못된 이메일/비밀번호 | 입력 정보 확인 |
| `Email rate limit exceeded` | 짧은 시간에 너무 많은 요청 | 1분 대기 후 재시도 |

### 🔍 WebSearch Hints

**Keywords**: `Supabase Auth Next.js 15 App Router`, `Supabase email authentication`
**Official Docs**: https://supabase.com/docs/guides/auth/auth-helpers/nextjs

### ✅ Validation Commands

```bash
# 회원가입 테스트
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# 로그인 테스트
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# 로그아웃 테스트
curl -X POST http://localhost:3000/api/auth/logout
```

### 📦 Dependencies

**필수 패키지**:
```bash
pnpm add zod
pnpm add @supabase/ssr
```

### 🔗 Blocked By

- TICKET-002 (Supabase 설정)

### 🔗 Blocks

- TICKET-006 (로그인 UI)

---

## TICKET-006: 로그인/회원가입 UI 구현

**Type**: `ui`
**Priority**: P0
**Estimated Effort**: 3시간

### 📋 Description

shadcn/ui를 활용한 로그인/회원가입 화면 구현

**참조**:
- UX.md 라인 401-451 (Login/Signup 화면)
- Design-Guide.md 라인 276-296 (버튼, 입력 필드 스타일)

### 🎯 Acceptance Criteria

- [x] shadcn/ui 설치 및 설정
- [x] 로그인 화면 구현
- [x] 회원가입 화면 구현
- [x] Form validation (Zod + React Hook Form)
- [x] 에러 메시지 표시
- [x] 로딩 상태 표시

### 🔧 Implementation Details

#### 1. shadcn/ui 설치

```bash
npx shadcn-ui@latest init

# 필요한 컴포넌트 설치
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
npx shadcn-ui@latest add form
npx shadcn-ui@latest add card
```

#### 2. 로그인 페이지

**src/app/(auth)/login/page.tsx**:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const loginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error)
      }

      router.push('/profiles')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Creator AI</CardTitle>
          <CardDescription>여러 SNS를 위한 AI 글쓰기</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="비밀번호 입력"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '로그인 중...' : '로그인'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => router.push('/signup')}
            >
              회원가입
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 3. 회원가입 페이지

**src/app/(auth)/signup/page.tsx**:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const signupSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다',
  path: ['confirmPassword'],
})

type SignupForm = z.infer<typeof signupSchema>

export default function SignupPage() {
  const router = useRouter()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error)
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>이메일을 확인해주세요!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              회원가입 확인 메일을 발송했습니다. 이메일의 링크를 클릭하여 계정을 활성화해주세요.
            </p>
            <Button
              className="mt-4 w-full"
              onClick={() => router.push('/login')}
            >
              로그인 페이지로
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="8자 이상"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">비밀번호 확인</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="비밀번호 다시 입력"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '가입 중...' : '가입하기'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

### 🧪 TDD Tests

**src/__tests__/login-page.test.tsx**:

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/(auth)/login/page'

describe('LoginPage', () => {
  it('renders login form', () => {
    render(<LoginPage />)
    expect(screen.getByLabelText('이메일')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument()
  })

  it('shows validation errors', async () => {
    render(<LoginPage />)
    const submitButton = screen.getByText('로그인')
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('유효한 이메일을 입력해주세요')).toBeInTheDocument()
    })
  })
})
```

### ✅ Validation Commands

```bash
# 개발 서버 실행 후 브라우저 테스트
pnpm dev
# http://localhost:3000/login

# 테스트 실행
pnpm test login-page.test.tsx
```

### 📦 Dependencies

**필수 패키지**:
```bash
pnpm add react-hook-form @hookform/resolvers zod
```

### 🔗 Blocked By

- TICKET-005 (Auth API)
- TICKET-001 (shadcn/ui 설정)

---

## 📊 Epic Summary

**Total Tickets**: 2개
**Estimated Effort**: 7시간
**Priority**: P0

**Dependencies**:
```
EPIC-001
    └─→ TICKET-005 (Auth API)
            └─→ TICKET-006 (Auth UI)
```

**Outputs**:
- Supabase Auth 연동 완료
- 로그인/회원가입 화면
- 세션 관리 Middleware
