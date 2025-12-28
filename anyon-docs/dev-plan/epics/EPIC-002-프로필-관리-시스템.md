# EPIC-002: 프로필 관리 시스템 (15% 비중)

> 여러 프로필 생성 및 관리, 프로필별 뇌/손 레퍼런스 세트 관리

---

## TICKET-004: Database Schema 생성 (Prisma)

**타입**: `database`

**우선순위**: P0

**예상 작업 시간**: 2-3시간

**목표**:
ERD 문서에 정의된 데이터베이스 스키마를 Prisma로 구현하고 Supabase에 마이그레이션

**데이터베이스 스키마** (ERD 참조):

ERD 문서 전체 참조:
- 라인 228-260: `users` 테이블
- 라인 263-299: `profiles` 테이블
- 라인 302-338: `brain_references` 테이블
- 라인 341-378: `hand_references` 테이블
- 라인 381-427: `generated_posts` 테이블
- 라인 430-472: `sns_accounts` 테이블
- 라인 475-500: `platforms` 테이블

**Prisma 스키마 구현**:

```prisma
// prisma/schema.prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [pgvector(map: "vector")]
}

model User {
  id         String   @id @default(uuid()) @db.Uuid
  email      String   @unique @db.VarChar(255)
  created_at DateTime @default(now()) @db.Timestamptz
  updated_at DateTime @updatedAt @db.Timestamptz

  // Relations
  profiles        Profile[]
  generated_posts GeneratedPost[]
  sns_accounts    SnsAccount[]
  api_usage_logs  ApiUsageLog[]

  @@index([email])
  @@index([created_at(sort: Desc)])
  @@map("users")
}

model Profile {
  id          String   @id @default(uuid()) @db.Uuid
  user_id     String   @db.Uuid
  name        String   @db.VarChar(100)
  description String?  @db.Text
  created_at  DateTime @default(now()) @db.Timestamptz
  updated_at  DateTime @updatedAt @db.Timestamptz

  // Relations
  user              User              @relation(fields: [user_id], references: [id], onDelete: Cascade)
  brain_references  BrainReference[]
  hand_references   HandReference[]
  generated_posts   GeneratedPost[]

  @@index([user_id])
  @@index([created_at(sort: Desc)])
  @@map("profiles")
}

model BrainReference {
  id         String                 @id @default(uuid()) @db.Uuid
  profile_id String                 @db.Uuid
  label      String                 @db.VarChar(100)
  content    String                 @db.Text
  embedding  Unsupported("vector")? // pgvector extension
  metadata   Json?                  @db.JsonB
  created_at DateTime               @default(now()) @db.Timestamptz

  // Relations
  profile Profile @relation(fields: [profile_id], references: [id], onDelete: Cascade)

  @@index([profile_id])
  @@index([created_at(sort: Desc)])
  // Vector index는 SQL로 별도 생성 필요
  @@map("brain_references")
}

model HandReference {
  id         String                 @id @default(uuid()) @db.Uuid
  profile_id String                 @db.Uuid
  label      String                 @db.VarChar(100)
  content    String                 @db.Text
  embedding  Unsupported("vector")? // pgvector extension
  metadata   Json?                  @db.JsonB
  created_at DateTime               @default(now()) @db.Timestamptz

  // Relations
  profile Profile @relation(fields: [profile_id], references: [id], onDelete: Cascade)

  @@index([profile_id])
  @@index([created_at(sort: Desc)])
  // Vector index는 SQL로 별도 생성 필요
  @@map("hand_references")
}

model GeneratedPost {
  id         String    @id @default(uuid()) @db.Uuid
  user_id    String    @db.Uuid
  profile_id String?   @db.Uuid
  topic      String    @db.Text
  platform   String    @db.VarChar(50)
  language   String    @default("ko") @db.VarChar(10)
  content    String    @db.Text
  metadata   Json?     @db.JsonB
  posted     Boolean   @default(false)
  posted_at  DateTime? @db.Timestamptz
  created_at DateTime  @default(now()) @db.Timestamptz

  // Relations
  user    User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  profile Profile? @relation(fields: [profile_id], references: [id], onDelete: SetNull)

  @@index([user_id])
  @@index([profile_id])
  @@index([platform])
  @@index([created_at(sort: Desc)])
  @@index([posted])
  @@map("generated_posts")
}

model SnsAccount {
  id            String    @id @default(uuid()) @db.Uuid
  user_id       String    @db.Uuid
  platform      String    @db.VarChar(50)
  account_id    String    @db.VarChar(255)
  account_name  String?   @db.VarChar(255)
  access_token  String    @db.Text // AES-256 암호화 필요
  refresh_token String?   @db.Text
  expires_at    DateTime? @db.Timestamptz
  is_active     Boolean   @default(true)
  created_at    DateTime  @default(now()) @db.Timestamptz
  updated_at    DateTime  @updatedAt @db.Timestamptz

  // Relations
  user User @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([user_id, platform, account_id])
  @@index([user_id])
  @@index([expires_at])
  @@map("sns_accounts")
}

model Platform {
  name            String  @id @db.VarChar(50)
  display_name    String  @db.VarChar(100)
  char_limit      Int?
  hashtag_support Boolean @default(true)
  emoji_support   Boolean @default(true)
  api_available   Boolean @default(false)
  guidelines      String? @db.Text

  @@index([api_available])
  @@map("platforms")
}

model ApiUsageLog {
  id          String   @id @default(uuid()) @db.Uuid
  user_id     String   @db.Uuid
  api_type    String   @db.VarChar(50)
  tokens_used Int
  cost        Decimal  @db.Decimal(10, 4)
  created_at  DateTime @default(now()) @db.Timestamptz

  // Relations
  user User @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@index([user_id])
  @@index([created_at(sort: Desc)])
  @@map("api_usage_logs")
}
```

**마이그레이션 스크립트**:

1. **pgvector 확장 활성화** (Supabase 대시보드에서 실행):
```sql
-- Supabase 대시보드 → SQL Editor에서 실행
CREATE EXTENSION IF NOT EXISTS vector;
```

2. **Prisma 마이그레이션**:
```bash
# DATABASE_URL 환경 변수 설정
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"

# 마이그레이션 생성
npx prisma migrate dev --name init

# 프로덕션 마이그레이션 배포
npx prisma migrate deploy
```

3. **Vector 인덱스 생성** (Prisma 미지원, SQL 직접 실행):
```sql
-- Supabase 대시보드 → SQL Editor에서 실행

-- brain_references 벡터 인덱스
CREATE INDEX brain_references_embedding_idx
ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- hand_references 벡터 인덱스
CREATE INDEX hand_references_embedding_idx
ON hand_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

4. **플랫폼 초기 데이터 삽입**:
```sql
INSERT INTO platforms (name, display_name, char_limit, hashtag_support, api_available, guidelines) VALUES
('instagram', '인스타그램', NULL, true, true, '해시태그와 짧은 문장 선호'),
('twitter', '트위터 / X', 280, true, true, '280자 제한, 간결하게'),
('blog', '블로그', NULL, true, false, '긴 호흡, 구조화된 글'),
('linkedin', '링크드인', NULL, true, true, '전문적 톤'),
('brunch', '브런치', NULL, false, false, '서사적 글쓰기'),
('medium', '미디엄', NULL, true, false, '영어 롱폼'),
('reddit', '레딧', NULL, false, false, '커뮤니티 중심');
```

**비즈니스 로직 (Pseudocode)**:

```
FUNCTION setupDatabase():
  1. Supabase 대시보드에서 pgvector 확장 활성화

  2. DATABASE_URL 환경 변수 설정:
     - Supabase 대시보드 → Settings → Database → Connection string 복사
     - .env.local에 추가

  3. Prisma 마이그레이션 실행:
     - npx prisma migrate dev --name init

  4. Vector 인덱스 생성 (SQL 직접 실행)

  5. 플랫폼 초기 데이터 삽입

  6. Prisma Client 생성:
     - npx prisma generate

  7. 검증:
     - Prisma Studio 실행 (npx prisma studio)
     - 테이블 확인
END FUNCTION
```

**TDD 테스트 케이스**:

```typescript
// src/__tests__/database.test.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

describe('데이터베이스 스키마', () => {
  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('[정상] users 테이블에 레코드 삽입 가능해야 함', async () => {
    const user = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`
      }
    })

    expect(user.id).toBeDefined()
    expect(user.email).toContain('@example.com')
  })

  it('[정상] profiles 테이블에 레코드 삽입 가능해야 함', async () => {
    const user = await prisma.user.create({
      data: { email: `user-${Date.now()}@example.com` }
    })

    const profile = await prisma.profile.create({
      data: {
        user_id: user.id,
        name: '테스트 프로필'
      }
    })

    expect(profile.id).toBeDefined()
    expect(profile.name).toBe('테스트 프로필')
  })

  it('[에러] 중복 이메일 삽입 시 에러 발생해야 함', async () => {
    const email = `unique-${Date.now()}@example.com`

    await prisma.user.create({ data: { email } })

    await expect(
      prisma.user.create({ data: { email } })
    ).rejects.toThrow('Unique constraint failed')
  })

  it('[정상] CASCADE 삭제: user 삭제 시 profiles도 삭제되어야 함', async () => {
    const user = await prisma.user.create({
      data: { email: `cascade-${Date.now()}@example.com` }
    })

    await prisma.profile.create({
      data: { user_id: user.id, name: '프로필1' }
    })

    await prisma.user.delete({ where: { id: user.id } })

    const profileCount = await prisma.profile.count({
      where: { user_id: user.id }
    })

    expect(profileCount).toBe(0)
  })
})
```

**예상 에러 & 해결책**:

| 에러 | 원인 | 해결책 |
|-----|------|--------|
| `P1001: Can't reach database server` | DATABASE_URL 잘못됨 | Supabase 연결 문자열 확인 |
| `pgvector extension does not exist` | pgvector 확장 미설치 | Supabase 대시보드에서 `CREATE EXTENSION vector` 실행 |
| `Migration failed` | 테이블 이미 존재 | `npx prisma migrate reset` 후 재실행 |
| `Unsupported field type vector` | Prisma가 vector 타입 미지원 | `Unsupported("vector")` 사용 |

**WebSearch 힌트**:

검색 키워드:
- "Prisma pgvector Supabase setup"
- "Prisma vector index PostgreSQL"
- "Supabase pgvector extension enable"

신뢰 도메인:
- prisma.io/docs
- supabase.com/docs
- github.com/pgvector/pgvector

**검증 명령어**:

```bash
# Prisma Studio로 테이블 확인
npx prisma studio

# 마이그레이션 상태 확인
npx prisma migrate status

# 데이터베이스 테스트
pnpm test src/__tests__/database.test.ts
```

**의존성**:

**필요한 라이브러리**:
- `@prisma/client` (^5.0.0)
- `prisma` (^5.0.0, dev)

**필요한 외부 리소스**:
- Supabase 프로젝트 생성
- DATABASE_URL 환경 변수

**Blocked By**: TICKET-001 (프로젝트 스캐폴딩)

**Outputs** (생성될 파일):
- `prisma/schema.prisma`
- `prisma/migrations/*/migration.sql`
- `node_modules/.prisma/client/` (자동 생성)

---

## TICKET-005: 프로필 목록 조회 API

**타입**: `api`

**우선순위**: P1

**예상 작업 시간**: 2시간

**목표**:
로그인한 사용자의 프로필 목록을 조회하는 API 구현

**API 명세**:

### GET /api/profiles
**Headers**:
```
Authorization: Bearer {jwt_token}
```

**Response (성공)**:
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "uuid",
        "name": "일상 계정",
        "description": "친근하고 밝은 톤",
        "brain_count": 3,
        "hand_count": 2,
        "created_at": "2025-01-15T11:00:00Z"
      },
      {
        "id": "uuid",
        "name": "전문가 계정",
        "description": "전문적이고 신뢰감 있는 톤",
        "brain_count": 5,
        "hand_count": 1,
        "created_at": "2025-01-16T09:30:00Z"
      }
    ]
  }
}
```

**Response (실패 - 인증 필요)**:
```json
{
  "success": false,
  "error": "인증이 필요합니다."
}
```

**에러 코드**:
- `401`: 인증 실패 (JWT 토큰 없음 또는 유효하지 않음)
- `500`: 서버 오류

**Side Effects**: 없음 (읽기 전용)

**데이터베이스 쿼리**:

```typescript
// src/app/api/profiles/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  // 1. JWT 토큰 검증
  const authHeader = request.headers.get('authorization')
  if (!authHeader) {
    return NextResponse.json(
      { success: false, error: '인증이 필요합니다.' },
      { status: 401 }
    )
  }

  const token = authHeader.replace('Bearer ', '')
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: { user }, error } = await supabase.auth.getUser(token)

  if (error || !user) {
    return NextResponse.json(
      { success: false, error: '유효하지 않은 토큰입니다.' },
      { status: 401 }
    )
  }

  // 2. 프로필 목록 조회 (뇌/손 레퍼런스 개수 포함)
  const profiles = await prisma.profile.findMany({
    where: { user_id: user.id },
    select: {
      id: true,
      name: true,
      description: true,
      created_at: true,
      _count: {
        select: {
          brain_references: true,
          hand_references: true
        }
      }
    },
    orderBy: { created_at: 'desc' }
  })

  // 3. 응답 포맷팅
  const formattedProfiles = profiles.map((profile) => ({
    id: profile.id,
    name: profile.name,
    description: profile.description,
    brain_count: profile._count.brain_references,
    hand_count: profile._count.hand_references,
    created_at: profile.created_at
  }))

  return NextResponse.json({
    success: true,
    data: { profiles: formattedProfiles }
  })
}
```

**TDD 테스트 케이스**:

```typescript
// src/__tests__/profiles-api.test.ts
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/profiles/route'

describe('GET /api/profiles', () => {
  let authToken: string

  beforeAll(async () => {
    // 테스트용 사용자 로그인 후 토큰 획득
    const loginResponse = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    })
    const loginData = await loginResponse.json()
    authToken = loginData.data.session.access_token
  })

  it('[정상] 인증된 사용자의 프로필 목록 반환', async () => {
    const request = new NextRequest('http://localhost:3000/api/profiles', {
      headers: { Authorization: `Bearer ${authToken}` }
    })

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(Array.isArray(data.data.profiles)).toBe(true)
  })

  it('[에러] Authorization 헤더 없으면 401 반환', async () => {
    const request = new NextRequest('http://localhost:3000/api/profiles')

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('인증이 필요합니다.')
  })

  it('[에러] 유효하지 않은 토큰이면 401 반환', async () => {
    const request = new NextRequest('http://localhost:3000/api/profiles', {
      headers: { Authorization: 'Bearer invalid-token' }
    })

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('유효하지 않은 토큰입니다.')
  })
})
```

**예상 에러 & 해결책**:

| 에러 | 원인 | 해결책 |
|-----|------|--------|
| `Invalid JWT` | 토큰 만료 또는 유효하지 않음 | 클라이언트에서 로그인 다시 요청 |
| `PrismaClientKnownRequestError` | DB 연결 실패 | DATABASE_URL 확인 |
| `_count is undefined` | Prisma 버전 문제 | Prisma 5.0+ 사용 확인 |

**WebSearch 힌트**:

검색 키워드:
- "Next.js App Router JWT authentication"
- "Prisma count relations"
- "Supabase JWT verify user"

**검증 명령어**:

```bash
# API 테스트
curl -X GET http://localhost:3000/api/profiles \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Jest 테스트
pnpm test src/__tests__/profiles-api.test.ts
```

**의존성**:

**Blocked By**:
- TICKET-002 (Authentication API)
- TICKET-004 (Database Schema)

**Outputs**:
- `src/app/api/profiles/route.ts`

---

## TICKET-006: 프로필 생성 API

**타입**: `api`

**우선순위**: P1

**예상 작업 시간**: 2시간

**목표**:
새 프로필을 생성하는 API 구현

**API 명세**:

### POST /api/profiles
**Headers**:
```
Authorization: Bearer {jwt_token}
```

**Request**:
```json
{
  "name": "일상 계정",
  "description": "친근하고 밝은 톤"
}
```

**Response (성공)**:
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "uuid",
      "name": "일상 계정",
      "description": "친근하고 밝은 톤",
      "created_at": "2025-01-15T11:00:00Z"
    }
  }
}
```

**Response (실패)**:
```json
{
  "success": false,
  "error": "프로필 이름은 필수입니다."
}
```

**에러 코드**:
- `400`: 잘못된 입력 (name 누락 또는 빈 문자열)
- `401`: 인증 실패
- `500`: 서버 오류

**Side Effects**:
- `profiles` 테이블에 새 레코드 생성

**비즈니스 로직 (Pseudocode)**:

```
FUNCTION createProfile(name, description, userId):
  1. 입력 검증:
     - name 필드 존재 여부 확인
     - name 길이 검증 (1-100자)

  2. IF 검증 실패:
     RETURN error "프로필 이름은 필수입니다."

  3. Prisma로 프로필 생성:
     profile = prisma.profile.create({
       data: {
         user_id: userId,
         name: name,
         description: description
       }
     })

  4. RETURN success { profile }
END FUNCTION
```

**구현 예시**:

```typescript
// src/app/api/profiles/route.ts
export async function POST(request: NextRequest) {
  // 1. JWT 검증
  const user = await verifyAuth(request)
  if (!user) {
    return NextResponse.json(
      { success: false, error: '인증이 필요합니다.' },
      { status: 401 }
    )
  }

  // 2. 요청 파싱
  const body = await request.json()
  const { name, description } = body

  // 3. 입력 검증
  if (!name || name.trim().length === 0) {
    return NextResponse.json(
      { success: false, error: '프로필 이름은 필수입니다.' },
      { status: 400 }
    )
  }

  if (name.length > 100) {
    return NextResponse.json(
      { success: false, error: '프로필 이름은 100자 이내여야 합니다.' },
      { status: 400 }
    )
  }

  // 4. 프로필 생성
  const profile = await prisma.profile.create({
    data: {
      user_id: user.id,
      name: name.trim(),
      description: description?.trim()
    }
  })

  return NextResponse.json({
    success: true,
    data: { profile }
  })
}
```

**TDD 테스트 케이스**:

```typescript
describe('POST /api/profiles', () => {
  it('[정상] 유효한 데이터로 프로필 생성 성공', async () => {
    const response = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        name: '일상 계정',
        description: '친근하고 밝은 톤'
      })
    })

    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.profile.name).toBe('일상 계정')
  })

  it('[에러] name 누락 시 400 반환', async () => {
    const response = await fetch('/api/profiles', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ description: '설명만 있음' })
    })

    expect(response.status).toBe(400)
  })
})
```

**검증 명령어**:

```bash
curl -X POST http://localhost:3000/api/profiles \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"일상 계정","description":"친근한 톤"}'
```

**의존성**:

**Blocked By**:
- TICKET-002 (Authentication)
- TICKET-004 (Database Schema)

**Outputs**:
- `src/app/api/profiles/route.ts` (POST 함수 추가)

---

## TICKET-007: 프로필 목록 UI 구현

**타입**: `ui`

**우선순위**: P1

**예상 작업 시간**: 3시간

**목표**:
프로필 목록을 표시하고, 새 프로필을 생성할 수 있는 화면 구현

**UI 명세** (UX 와이어프레임 참조):

UX 문서 라인 453-493 참조 (프로필 목록 화면)
UX 문서 라인 495-510 참조 (새 프로필 만들기 화면)

**사용자 플로우**:
1. 로그인 성공 후 프로필 목록 화면으로 리다이렉트
2. 기존 프로필 카드 표시:
   - 프로필 이름
   - 뇌 레퍼런스 개수 | 손 레퍼런스 개수
   - 클릭 시 글쓰기 화면으로 이동
3. "+ 새 프로필 만들기" 버튼
4. 버튼 클릭 시 프로필 생성 화면으로 이동
5. 하단 탭바 (프로필/글쓰기/히스토리/설정)

**구현 예시**:

```tsx
// src/app/(dashboard)/profiles/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'

interface Profile {
  id: string
  name: string
  description: string | null
  brain_count: number
  hand_count: number
}

export default function ProfilesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfiles()
  }, [])

  const loadProfiles = async () => {
    try {
      const response = await fetch('/api/profiles', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      })

      const data = await response.json()

      if (data.success) {
        setProfiles(data.data.profiles)
      } else {
        toast({
          title: '프로필 로딩 실패',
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

  if (loading) {
    return <div>로딩 중...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b p-4">
        <h1 className="text-lg font-semibold text-center">프로필</h1>
      </header>

      {/* Content */}
      <div className="p-4">
        <p className="text-gray-600 mb-4">
          프로필을 선택하거나 새로 만드세요
        </p>

        {/* Profile Cards */}
        <div className="space-y-3">
          {profiles.map((profile) => (
            <Card
              key={profile.id}
              className="p-4 cursor-pointer hover:border-violet-500 transition"
              onClick={() => router.push(`/write?profile=${profile.id}`)}
            >
              <div className="font-semibold text-base mb-1">
                {profile.name}
              </div>
              <div className="text-sm text-gray-500">
                뇌 레퍼런스 {profile.brain_count}개 | 손 레퍼런스 {profile.hand_count}개
              </div>
            </Card>
          ))}
        </div>

        {/* Create Button */}
        <Button
          className="w-full mt-4 bg-violet-500 hover:bg-violet-600"
          onClick={() => router.push('/profiles/create')}
        >
          + 새 프로필 만들기
        </Button>
      </div>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-sm font-semibold text-gray-900">
          <span className="text-2xl mb-1">◉</span>
          프로필
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/write')}
        >
          <span className="text-2xl mb-1">✎</span>
          글쓰기
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/history')}
        >
          <span className="text-2xl mb-1">☰</span>
          히스토리
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/settings')}
        >
          <span className="text-2xl mb-1">⚙</span>
          설정
        </button>
      </nav>
    </div>
  )
}
```

**TDD 테스트 케이스**:

```typescript
import { render, screen, waitFor } from '@testing-library/react'
import ProfilesPage from '@/app/(dashboard)/profiles/page'

describe('프로필 목록 UI', () => {
  it('[정상] 프로필 카드가 렌더링되어야 함', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve({
            success: true,
            data: {
              profiles: [
                {
                  id: '1',
                  name: '일상 계정',
                  brain_count: 3,
                  hand_count: 2
                }
              ]
            }
          })
      })
    ) as any

    render(<ProfilesPage />)

    await waitFor(() => {
      expect(screen.getByText('일상 계정')).toBeInTheDocument()
      expect(screen.getByText(/뇌 레퍼런스 3개/)).toBeInTheDocument()
    })
  })
})
```

**의존성**:

**Blocked By**:
- TICKET-005 (프로필 목록 API)
- TICKET-006 (프로필 생성 API)

**Outputs**:
- `src/app/(dashboard)/profiles/page.tsx`
- `src/app/(dashboard)/profiles/create/page.tsx`
- `src/components/ui/card.tsx`
