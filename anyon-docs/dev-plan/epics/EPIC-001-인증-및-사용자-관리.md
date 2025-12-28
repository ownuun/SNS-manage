# EPIC-001: 인증 및 사용자 관리 (10% 비중)

> 사용자 회원가입, 로그인, 기본 프로필 관리 기능

---

## TICKET-001: Next.js + Supabase 프로젝트 스캐폴딩

**타입**: `scaffolding`

**우선순위**: P0 (최고 우선순위)

**예상 작업 시간**: 2-3시간

**목표**:
Next.js 15 프로젝트 초기 구조 생성, Supabase 연동, shadcn/ui 설치, 필수 패키지 설치

**상세 설명**:
TRD에 명시된 기술 스택으로 프로젝트를 초기화합니다:
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase 클라이언트
- Zustand (상태 관리)
- Prisma ORM

**구현 단계**:

1. **Next.js 프로젝트 생성**
```bash
npx create-next-app@latest creator-ai \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"
```

2. **필수 패키지 설치**
```bash
cd creator-ai
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
pnpm add zustand react-hook-form @hookform/resolvers zod
pnpm add langchain openai
pnpm add @prisma/client
pnpm add next-intl
pnpm add -D prisma @types/node
```

3. **shadcn/ui 초기화**
```bash
npx shadcn-ui@latest init
# 설정: Default style, Zinc color, CSS variables 사용
```

4. **폴더 구조 생성**
```
creator-ai/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # 인증 관련 페이지
│   │   ├── (dashboard)/       # 메인 대시보드
│   │   └── api/               # API Routes
│   ├── components/            # 재사용 컴포넌트
│   │   ├── ui/                # shadcn/ui 컴포넌트
│   │   └── features/          # 기능별 컴포넌트
│   ├── lib/                   # 유틸리티
│   │   ├── supabase/          # Supabase 클라이언트
│   │   └── utils.ts           # 공통 유틸리티
│   ├── store/                 # Zustand 스토어
│   └── types/                 # TypeScript 타입
├── prisma/
│   └── schema.prisma          # DB 스키마
└── public/
```

5. **환경 변수 설정**
`.env.local` 파일 생성:
```bash
# Supabase (사용자가 직접 입력 필요)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI (사용자가 직접 입력 필요)
OPENAI_API_KEY=your_openai_key
```

6. **Supabase 클라이언트 설정**
`src/lib/supabase/client.ts` 생성:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**TDD 테스트 케이스**:

```typescript
// src/__tests__/scaffolding.test.ts
import { describe, it, expect } from '@jest/globals'

describe('프로젝트 스캐폴딩', () => {
  it('[정상] package.json에 필수 패키지가 모두 설치되어 있어야 함', async () => {
    const packageJson = require('../../package.json')

    expect(packageJson.dependencies).toHaveProperty('@supabase/supabase-js')
    expect(packageJson.dependencies).toHaveProperty('next')
    expect(packageJson.dependencies).toHaveProperty('zustand')
    expect(packageJson.dependencies).toHaveProperty('langchain')
  })

  it('[정상] src/lib/supabase/client.ts 파일이 존재해야 함', () => {
    const fs = require('fs')
    const path = require('path')

    const clientPath = path.join(__dirname, '../lib/supabase/client.ts')
    expect(fs.existsSync(clientPath)).toBe(true)
  })
})
```

**예상 에러 & 해결책**:

| 에러 | 원인 | 해결책 |
|-----|------|--------|
| `Module not found: @supabase/supabase-js` | 패키지 미설치 | `pnpm add @supabase/supabase-js` 실행 |
| `Invalid Supabase URL` | 환경 변수 미설정 | `.env.local` 파일 생성 및 URL/Key 입력 |
| `pnpm: command not found` | pnpm 미설치 | `npm install -g pnpm` 실행 |
| `tailwindcss 버전 충돌` | Next.js 15와 Tailwind 호환 문제 | `tailwindcss@3.4+` 버전 사용 |

**WebSearch 힌트**:

검색 키워드:
- "Next.js 15 App Router shadcn/ui setup 2025"
- "Supabase Next.js authentication setup"
- "Prisma PostgreSQL Supabase connection"

신뢰 도메인:
- nextjs.org
- ui.shadcn.com
- supabase.com
- prisma.io

**검증 명령어**:

```bash
# 개발 서버 실행 (정상 작동 확인)
pnpm dev

# 타입 체크
pnpm type-check

# 빌드 테스트
pnpm build
```

**의존성**:

**필요한 외부 리소스**:
- Supabase 프로젝트 (무료 tier: https://supabase.com)
- OpenAI API Key (https://platform.openai.com)
- Node.js 18+ 설치
- pnpm 설치

**Blocked By**: 없음 (첫 티켓)

**Outputs** (생성될 파일):
- `package.json`
- `src/lib/supabase/client.ts`
- `src/app/layout.tsx`
- `tailwind.config.js`
- `prisma/schema.prisma` (기본 구조)

---

## TICKET-002: Supabase Authentication 설정 (이메일/비밀번호)

**타입**: `auth`

**우선순위**: P0

**예상 작업 시간**: 3-4시간

**목표**:
Supabase Auth를 활용한 이메일/비밀번호 기반 회원가입 및 로그인 기능 구현

**상세 설명**:
TRD의 인증 요구사항에 따라 Supabase Auth로 회원가입/로그인을 구현합니다.
- 이메일/비밀번호 인증
- 이메일 인증 메일 발송
- JWT 토큰 기반 세션 관리

**API 명세**:

### POST /api/auth/signup
**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (성공)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "message": "인증 메일이 발송되었습니다. 이메일을 확인해주세요."
  }
}
```

**Response (실패)**:
```json
{
  "success": false,
  "error": "이미 사용 중인 이메일입니다."
}
```

### POST /api/auth/login
**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (성공)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "session": {
      "access_token": "jwt_token",
      "expires_at": 1234567890
    }
  }
}
```

**Response (실패)**:
```json
{
  "success": false,
  "error": "이메일 또는 비밀번호가 올바르지 않습니다."
}
```

**에러 코드**:
- `400`: 잘못된 입력 (이메일 형식 오류, 비밀번호 길이 부족)
- `401`: 인증 실패 (로그인 정보 불일치)
- `409`: 중복 (이미 사용 중인 이메일)
- `500`: 서버 오류

**Side Effects**:
- 회원가입 시 `users` 테이블에 레코드 생성
- 이메일 인증 메일 발송 (Supabase 자동)
- JWT 토큰 생성 및 클라이언트에 전달

**데이터베이스 스키마** (ERD 참조):

ERD 문서 라인 228-260 참조 (`users` 테이블)

Prisma 스키마:
```prisma
model User {
  id         String   @id @default(uuid())
  email      String   @unique
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt

  profiles        Profile[]
  generated_posts GeneratedPost[]
  sns_accounts    SnsAccount[]

  @@index([email])
  @@index([created_at])
  @@map("users")
}
```

**UI 명세** (UX 와이어프레임 참조):

UX 문서 라인 401-424 참조 (로그인 화면)
UX 문서 라인 427-451 참조 (회원가입 화면)

**사용자 플로우**:
1. 사용자가 로그인 화면 진입 (`/login`)
2. 이메일/비밀번호 입력
3. "로그인" 버튼 클릭
4. API 호출 → Supabase Auth 검증
5. 성공 시 → 프로필 목록 화면으로 리다이렉트 (`/profiles`)
6. 실패 시 → 에러 메시지 표시

**비즈니스 로직 (Pseudocode)**:

```
FUNCTION handleSignup(email, password):
  1. 입력 검증:
     - email 형식 검증 (정규식)
     - password 길이 검증 (최소 8자)

  2. IF 검증 실패:
     RETURN error "잘못된 입력입니다."

  3. Supabase Auth 호출:
     result = supabase.auth.signUp({ email, password })

  4. IF result.error:
     IF error.message contains "already registered":
       RETURN error "이미 사용 중인 이메일입니다."
     ELSE:
       RETURN error "회원가입 실패"

  5. ELSE:
     RETURN success {
       user: result.user,
       message: "인증 메일이 발송되었습니다."
     }
END FUNCTION

FUNCTION handleLogin(email, password):
  1. 입력 검증:
     - email 형식 검증
     - password 존재 검증

  2. IF 검증 실패:
     RETURN error "잘못된 입력입니다."

  3. Supabase Auth 호출:
     result = supabase.auth.signInWithPassword({ email, password })

  4. IF result.error:
     RETURN error "이메일 또는 비밀번호가 올바르지 않습니다."

  5. ELSE:
     RETURN success {
       user: result.user,
       session: result.session
     }
END FUNCTION
```

**TDD 테스트 케이스**:

```typescript
// src/__tests__/auth.test.ts
import { describe, it, expect, beforeEach } from '@jest/globals'
import { supabase } from '@/lib/supabase/client'

describe('인증 API', () => {
  const testEmail = `test-${Date.now()}@example.com`
  const testPassword = 'password123'

  describe('POST /api/auth/signup', () => {
    it('[정상] 유효한 이메일/비밀번호로 회원가입 성공', async () => {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword
        })
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.user.email).toBe(testEmail)
    })

    it('[에러] 중복 이메일로 회원가입 시도 시 409 반환', async () => {
      // 첫 번째 회원가입
      await fetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email: testEmail, password: testPassword })
      })

      // 두 번째 회원가입 (중복)
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email: testEmail, password: testPassword })
      })

      expect(response.status).toBe(409)
    })

    it('[에러] 잘못된 이메일 형식 시 400 반환', async () => {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email: 'invalid-email', password: testPassword })
      })

      expect(response.status).toBe(400)
    })
  })

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // 테스트용 계정 생성
      await supabase.auth.signUp({ email: testEmail, password: testPassword })
    })

    it('[정상] 올바른 이메일/비밀번호로 로그인 성공', async () => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: testEmail, password: testPassword })
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.session).toBeDefined()
    })

    it('[에러] 잘못된 비밀번호로 로그인 시 401 반환', async () => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: testEmail, password: 'wrong-password' })
      })

      expect(response.status).toBe(401)
    })
  })
})
```

**예상 에러 & 해결책**:

| 에러 | 원인 | 해결책 |
|-----|------|--------|
| `Invalid login credentials` | 잘못된 이메일/비밀번호 | 사용자에게 "이메일 또는 비밀번호가 올바르지 않습니다" 표시 |
| `Email not confirmed` | 이메일 인증 미완료 | 사용자에게 "이메일 인증을 완료해주세요" 안내 |
| `User already registered` | 중복 이메일 | 사용자에게 "이미 사용 중인 이메일입니다" 표시 |
| `Password should be at least 6 characters` | 비밀번호 너무 짧음 | 클라이언트에서 먼저 검증 (최소 8자) |

**WebSearch 힌트**:

검색 키워드:
- "Supabase Auth Next.js App Router setup"
- "Supabase email password authentication"
- "Next.js Supabase JWT session management"

신뢰 도메인:
- supabase.com/docs/guides/auth
- nextjs.org/docs

**검증 명령어**:

```bash
# API 테스트 (회원가입)
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# API 테스트 (로그인)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Jest 테스트 실행
pnpm test src/__tests__/auth.test.ts
```

**의존성**:

**필요한 라이브러리**:
- `@supabase/supabase-js` (^2.0.0)
- `@supabase/auth-helpers-nextjs` (^0.10.0)
- `zod` (^3.22.0) - 입력 검증용

**필요한 파일**:
- `src/lib/supabase/client.ts` (TICKET-001에서 생성)

**Blocked By**: TICKET-001 (프로젝트 스캐폴딩)

**Outputs** (생성될 파일):
- `src/app/api/auth/signup/route.ts`
- `src/app/api/auth/login/route.ts`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/signup/page.tsx`

---

## TICKET-003: 로그인/회원가입 UI 구현 (shadcn/ui)

**타입**: `ui`

**우선순위**: P1

**예상 작업 시간**: 2-3시간

**목표**:
shadcn/ui를 활용한 로그인 및 회원가입 화면 구현

**상세 설명**:
Design Guide의 색상 시스템과 UX 와이어프레임에 따라 로그인/회원가입 화면을 구현합니다.

**UI 명세** (UX 와이어프레임 참조):

UX 문서 라인 401-424 참조 (로그인 화면)
UX 문서 라인 427-451 참조 (회원가입 화면)

**사용자 플로우**:

**로그인 화면** (`/login`):
1. 이메일 입력 필드
2. 비밀번호 입력 필드
3. "로그인" 버튼 (Primary)
4. "회원가입" 버튼 (Secondary)
5. "비밀번호를 잊으셨나요?" 링크

**회원가입 화면** (`/signup`):
1. 뒤로가기 버튼 (← 아이콘)
2. 이메일 입력 필드
3. 비밀번호 입력 필드 (최소 8자 표시)
4. 비밀번호 확인 입력 필드
5. "가입하기" 버튼 (Primary)

**상태 관리**:
- 로딩 중 (API 호출 시 버튼 비활성화)
- 에러 메시지 표시 (입력 필드 아래 빨간색)
- 성공 시 리다이렉트

**디자인 가이드 적용** (design-guide.md 참조):

색상:
- Primary 버튼: `#8B5CF6` 배경, 흰색 텍스트
- Secondary 버튼: `#06B6D4` 배경, 흰색 텍스트
- 에러 메시지: `#EF4444`

타이포그래피:
- H1 (페이지 제목): 36px, Bold
- Body (입력 필드): 16px, Regular
- Caption (에러 메시지): 12px, Regular

간격:
- 입력 필드 간격: 16px
- 버튼 간격: 12px
- 페이지 상단 여백: 120px (30vh)

**구현 예시**:

```tsx
// src/app/(auth)/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (data.success) {
        toast({ title: '로그인 성공!' })
        router.push('/profiles')
      } else {
        toast({
          title: '로그인 실패',
          description: data.error,
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: '오류 발생',
        description: '다시 시도해주세요.',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 p-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Creator AI</h1>
          <p className="mt-2 text-gray-600">여러 SNS를 위한 AI 글쓰기</p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 입력"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-violet-500 hover:bg-violet-600"
            disabled={loading}
          >
            {loading ? '로그인 중...' : '로그인'}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => router.push('/signup')}
          >
            회원가입
          </Button>

          <div className="text-center">
            <a href="#" className="text-sm text-gray-600 hover:text-violet-500">
              비밀번호를 잊으셨나요?
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}
```

**TDD 테스트 케이스**:

```typescript
// src/__tests__/login-ui.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/(auth)/login/page'

describe('로그인 UI', () => {
  it('[정상] 로그인 폼이 렌더링되어야 함', () => {
    render(<LoginPage />)

    expect(screen.getByText('Creator AI')).toBeInTheDocument()
    expect(screen.getByLabelText('이메일')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument()
    expect(screen.getByText('로그인')).toBeInTheDocument()
  })

  it('[정상] 이메일과 비밀번호 입력 가능해야 함', () => {
    render(<LoginPage />)

    const emailInput = screen.getByLabelText('이메일') as HTMLInputElement
    const passwordInput = screen.getByLabelText('비밀번호') as HTMLInputElement

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })

    expect(emailInput.value).toBe('test@example.com')
    expect(passwordInput.value).toBe('password123')
  })

  it('[정상] 로그인 버튼 클릭 시 API 호출되어야 함', async () => {
    const mockFetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ success: true })
      })
    )
    global.fetch = mockFetch as any

    render(<LoginPage />)

    fireEvent.change(screen.getByLabelText('이메일'), {
      target: { value: 'test@example.com' }
    })
    fireEvent.change(screen.getByLabelText('비밀번호'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByText('로그인'))

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', expect.any(Object))
    })
  })
})
```

**예상 에러 & 해결책**:

| 에러 | 원인 | 해결책 |
|-----|------|--------|
| `Module not found: @/components/ui/button` | shadcn/ui 컴포넌트 미설치 | `npx shadcn-ui@latest add button input label` 실행 |
| `toast is not defined` | Toast 컴포넌트 미설치 | `npx shadcn-ui@latest add toast` 실행 |
| CSS 스타일 미적용 | Tailwind CSS 설정 누락 | `tailwind.config.js` 확인 |

**WebSearch 힌트**:

검색 키워드:
- "shadcn/ui login form example"
- "Next.js App Router authentication UI"
- "shadcn/ui toast notification"

신뢰 도메인:
- ui.shadcn.com
- nextjs.org

**검증 명령어**:

```bash
# 개발 서버 실행 후 브라우저에서 확인
pnpm dev
# http://localhost:3000/login 접속

# UI 테스트 실행
pnpm test src/__tests__/login-ui.test.tsx
```

**의존성**:

**필요한 라이브러리**:
- shadcn/ui: `button`, `input`, `label`, `toast` 컴포넌트

**필요한 API**:
- `POST /api/auth/login` (TICKET-002에서 생성)
- `POST /api/auth/signup` (TICKET-002에서 생성)

**Blocked By**:
- TICKET-001 (프로젝트 스캐폴딩)
- TICKET-002 (API 구현)

**Outputs** (생성될 파일):
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/signup/page.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/label.tsx`
- `src/components/ui/toast.tsx`
