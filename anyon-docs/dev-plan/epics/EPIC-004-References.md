# EPIC-004: 뇌/손 레퍼런스 관리 (20% 비중)

> 지식(뇌)과 스타일(손) 레퍼런스 등록, OpenAI 임베딩 생성, pgvector 저장

**참조**: PRD.md 라인 54-60, 62-69

---

## TICKET-010: OpenAI 임베딩 서비스 구현

**Type**: `api`
**Priority**: P0
**Estimated Effort**: 3시간

### 📋 Description

OpenAI text-embedding-3-small API 연동, 벡터 임베딩 생성 서비스

**참조**: Architecture.md 라인 161-170

### Implementation

**src/lib/openai/embedding.ts**:

```typescript
import { OpenAI } from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  })

  return response.data[0].embedding
}
```

### 📦 Dependencies

```bash
pnpm add openai
```

### 🔗 Blocked By

- TICKET-007 (Prisma 스키마)

---

## TICKET-011: 레퍼런스 등록 API

**Type**: `api`
**Priority**: P0
**Estimated Effort**: 5시간

### 📋 Description

뇌/손 레퍼런스 등록, 임베딩 생성, pgvector 저장

**API Endpoints**:
- `POST /api/references` - 레퍼런스 등록
- `GET /api/profiles/:id/references` - 레퍼런스 목록
- `DELETE /api/references/:id` - 레퍼런스 삭제

### Implementation

**src/app/api/references/route.ts**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/openai/embedding'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const referenceSchema = z.object({
  profileId: z.string().uuid(),
  type: z.enum(['brain', 'hand']),
  label: z.string().min(1).max(100),
  content: z.string().min(50),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { profileId, type, label, content } = referenceSchema.parse(body)

    // OpenAI 임베딩 생성
    const embedding = await generateEmbedding(content)

    // pgvector에 저장
    if (type === 'brain') {
      const brainRef = await prisma.$executeRaw`
        INSERT INTO brain_references (id, profile_id, label, content, embedding)
        VALUES (gen_random_uuid(), ${profileId}, ${label}, ${content}, ${embedding}::vector)
      `

      return NextResponse.json({ message: '뇌 레퍼런스 등록 완료!' })
    } else {
      await prisma.$executeRaw`
        INSERT INTO hand_references (id, profile_id, label, content, embedding)
        VALUES (gen_random_uuid(), ${profileId}, ${label}, ${content}, ${embedding}::vector)
      `

      return NextResponse.json({ message: '손 레퍼런스 등록 완료!' })
    }
  } catch (error) {
    console.error('Reference creation error:', error)
    return NextResponse.json(
      { error: '레퍼런스 등록 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
```

### 🔗 Blocked By

- TICKET-010 (OpenAI 임베딩)
- TICKET-008 (프로필 API)

---

## TICKET-012: 레퍼런스 등록 UI

**Type**: `ui`
**Priority**: P0
**Estimated Effort**: 4시간

### 📋 Description

레퍼런스 등록 화면, 뇌/손 선택, 텍스트 입력

**참조**: UX.md 라인 512-574

### 🔗 Blocked By

- TICKET-011 (레퍼런스 API)

---

## 📊 Epic Summary

**Total Tickets**: 3개
**Estimated Effort**: 12시간
**Outputs**: 뇌/손 레퍼런스 관리 시스템, OpenAI 임베딩 연동
