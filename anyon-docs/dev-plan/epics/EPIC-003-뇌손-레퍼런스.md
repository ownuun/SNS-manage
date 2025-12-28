# EPIC-003: 뇌/손 레퍼런스 시스템

**Epic Weight**: 25%
**Epic Description**: 레퍼런스 등록, OpenAI 임베딩, pgvector 저장, 관리 UI

## Epic Overview

### PRD 요구사항
```
4.2 뇌/손 레퍼런스 등록
- 수동 선택 방식: 사용자가 텍스트 복붙 시 "뇌에 저장" 또는 "손에 저장" 직접 선택
- 지속 업데이트: 기존 레퍼런스에 새 글 계속 추가해서 학습 강화
- 벤치마킹 다중 등록: 뇌/손 각각 여러 명의 레퍼런스 추가 가능

뇌 파트 (Brain): 지식, 내용, 정보를 담는 레퍼런스
손 파트 (Hand): 말투, 어투, 표현 스타일을 담는 레퍼런스
```

### Architecture Flow
```
1. 사용자 텍스트 붙여넣기 + "뇌에 저장" 클릭
2. OpenAI Embedding API 호출 → 벡터(1536차원) 반환
3. pgvector에 저장
4. 원본 텍스트도 DB에 저장
```

### Database Schema
```sql
-- brain_references
CREATE TABLE brain_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- hand_references
CREATE TABLE hand_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vector Indexes
CREATE INDEX brain_embedding_idx ON brain_references
  USING ivfflat (embedding vector_cosine_ops);

CREATE INDEX hand_embedding_idx ON hand_references
  USING ivfflat (embedding vector_cosine_ops);
```

---

## TICKET-009: 레퍼런스 등록 UI

**Type**: `ui`
**Priority**: High
**Estimated Time**: 4 hours
**Dependencies**: None

### Description
UX 문서의 "Add Reference" 섹션(라인 513-574)을 기반으로 레퍼런스 등록 UI 컴포넌트를 구현합니다.

### Requirements

#### Functional Requirements
1. **뇌 레퍼런스 섹션 (UX 라인 521-548)**
   - 레퍼런스 이름 입력 필드
   - 텍스트 내용 입력 필드 (textarea, 최소 5줄)
   - "뇌에 추가" 버튼
   - 기존 뇌 레퍼런스 목록 표시 (라벨, 생성일, 삭제 버튼)

2. **손 레퍼런스 섹션 (UX 라인 550-571)**
   - 레퍼런스 이름 입력 필드
   - 텍스트 내용 입력 필드 (textarea, 최소 5줄)
   - "손에 추가" 버튼
   - 기존 손 레퍼런스 목록 표시 (라벨, 생성일, 삭제 버튼)

3. **폼 검증**
   - 레퍼런스 이름: 필수, 1-100자
   - 텍스트 내용: 필수, 최소 10자

4. **사용자 피드백**
   - 로딩 상태 표시 (버튼 비활성화 + 스피너)
   - 성공 토스트: "뇌 레퍼런스가 추가되었습니다" / "손 레퍼런스가 추가되었습니다"
   - 에러 토스트: API 오류 시 표시

#### Technical Requirements
- **Framework**: Next.js 14 (App Router)
- **UI Library**: shadcn/ui (Card, Input, Textarea, Button)
- **State Management**: React useState, useEffect
- **API Calls**: fetch API to `/api/references/brain` and `/api/references/hand`

### File Structure
```
src/app/(dashboard)/profiles/[id]/references/page.tsx
```

### Implementation Details

#### Component Structure
```tsx
export default function ReferencesPage({ params }: { params: { id: string } }) {
  // State
  const [brainLabel, setBrainLabel] = useState('')
  const [brainContent, setBrainContent] = useState('')
  const [handLabel, setHandLabel] = useState('')
  const [handContent, setHandContent] = useState('')
  const [brainRefs, setBrainRefs] = useState<BrainReference[]>([])
  const [handRefs, setHandRefs] = useState<HandReference[]>([])
  const [loading, setLoading] = useState({ brain: false, hand: false })

  // Handlers
  const handleAddBrain = async () => { ... }
  const handleAddHand = async () => { ... }
  const handleDeleteBrain = async (id: string) => { ... }
  const handleDeleteHand = async (id: string) => { ... }

  return (
    <div className="space-y-8">
      {/* Brain References Section */}
      <Card>
        <CardHeader>
          <CardTitle>뇌 레퍼런스 (Brain)</CardTitle>
          <CardDescription>지식, 내용, 정보를 담는 레퍼런스</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Add Brain Form */}
          {/* Brain References List */}
        </CardContent>
      </Card>

      {/* Hand References Section */}
      <Card>
        <CardHeader>
          <CardTitle>손 레퍼런스 (Hand)</CardTitle>
          <CardDescription>말투, 어투, 표현 스타일을 담는 레퍼런스</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Add Hand Form */}
          {/* Hand References List */}
        </CardContent>
      </Card>
    </div>
  )
}
```

#### API Integration
```typescript
// Add Brain Reference
const handleAddBrain = async () => {
  setLoading({ ...loading, brain: true })
  try {
    const res = await fetch('/api/references/brain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId: params.id,
        label: brainLabel,
        content: brainContent
      })
    })

    if (!res.ok) throw new Error('Failed to add brain reference')

    const newRef = await res.json()
    setBrainRefs([...brainRefs, newRef])
    setBrainLabel('')
    setBrainContent('')
    toast.success('뇌 레퍼런스가 추가되었습니다')
  } catch (error) {
    toast.error('레퍼런스 추가에 실패했습니다')
  } finally {
    setLoading({ ...loading, brain: false })
  }
}
```

### Acceptance Criteria
- [ ] 뇌 레퍼런스 추가 폼이 정상 작동
- [ ] 손 레퍼런스 추가 폼이 정상 작동
- [ ] 입력 필드 검증이 정확히 동작
- [ ] 레퍼런스 목록이 정확히 표시
- [ ] 삭제 버튼이 정상 작동
- [ ] 로딩 상태가 올바르게 표시
- [ ] 성공/실패 토스트가 표시
- [ ] 반응형 디자인 (모바일/데스크톱)

### Testing Checklist
- [ ] 빈 입력으로 제출 시 검증 에러
- [ ] 정상 데이터로 뇌 레퍼런스 추가
- [ ] 정상 데이터로 손 레퍼런스 추가
- [ ] 레퍼런스 삭제 기능
- [ ] API 에러 시 에러 토스트 표시
- [ ] 페이지 로드 시 기존 레퍼런스 표시

---

## TICKET-010: OpenAI Embedding 서비스

**Type**: `integration`
**Priority**: High
**Estimated Time**: 3 hours
**Dependencies**: None

### Description
OpenAI의 `text-embedding-3-small` 모델을 사용하여 텍스트를 1536차원 벡터로 변환하는 서비스를 구현합니다.

### Requirements

#### Functional Requirements
1. **텍스트 임베딩 생성**
   - 입력: 텍스트 문자열
   - 출력: 1536차원 float 배열
   - 모델: `text-embedding-3-small`

2. **에러 핸들링**
   - API 키 누락 처리
   - API 호출 실패 처리
   - 텍스트 길이 초과 처리 (최대 8191 토큰)

3. **비용 최적화**
   - 모델: text-embedding-3-small ($0.02/1M tokens)
   - 불필요한 공백 제거
   - 배치 처리 지원 (향후 확장)

#### Technical Requirements
- **Library**: `openai` npm package (latest)
- **API Version**: OpenAI API v1
- **Environment Variable**: `OPENAI_API_KEY`

### File Structure
```
src/lib/openai/embedding.ts
```

### Implementation Details

```typescript
import OpenAI from 'openai'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export interface EmbeddingResult {
  embedding: number[]
  tokenCount: number
}

/**
 * Generate text embedding using OpenAI text-embedding-3-small
 * @param text - Input text to embed
 * @returns Embedding vector (1536 dimensions) and token count
 * @throws Error if API call fails or API key is missing
 */
export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured')
  }

  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty')
  }

  try {
    // Clean text: remove extra whitespace
    const cleanText = text.trim().replace(/\s+/g, ' ')

    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: cleanText,
      encoding_format: 'float'
    })

    return {
      embedding: response.data[0].embedding,
      tokenCount: response.usage.total_tokens
    }
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      throw new Error(`OpenAI API Error: ${error.message}`)
    }
    throw error
  }
}

/**
 * Generate embeddings for multiple texts (batch processing)
 * @param texts - Array of texts to embed
 * @returns Array of embedding results
 */
export async function generateEmbeddingsBatch(
  texts: string[]
): Promise<EmbeddingResult[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured')
  }

  if (!texts || texts.length === 0) {
    throw new Error('Texts array cannot be empty')
  }

  try {
    const cleanTexts = texts.map(text =>
      text.trim().replace(/\s+/g, ' ')
    )

    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: cleanTexts,
      encoding_format: 'float'
    })

    return response.data.map((item, index) => ({
      embedding: item.embedding,
      tokenCount: response.usage.total_tokens / texts.length // Approximate
    }))
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      throw new Error(`OpenAI API Error: ${error.message}`)
    }
    throw error
  }
}
```

### Environment Configuration

Add to `.env.local`:
```bash
OPENAI_API_KEY=sk-proj-...
```

### Acceptance Criteria
- [ ] `generateEmbedding()` 함수가 1536차원 벡터 반환
- [ ] API 키 누락 시 명확한 에러 메시지
- [ ] 빈 텍스트 입력 시 에러 처리
- [ ] 토큰 수가 정확히 반환됨
- [ ] `generateEmbeddingsBatch()` 배치 처리 정상 작동
- [ ] OpenAI API 에러 시 적절한 에러 메시지

### Testing Checklist
- [ ] 단일 텍스트 임베딩 생성
- [ ] 배치 텍스트 임베딩 생성
- [ ] API 키 누락 시나리오
- [ ] 빈 텍스트 입력 시나리오
- [ ] 긴 텍스트 입력 (1000+ 글자)
- [ ] 한글/영어 혼합 텍스트

---

## TICKET-011: 레퍼런스 등록 API (뇌)

**Type**: `api`
**Priority**: High
**Estimated Time**: 4 hours
**Dependencies**: TICKET-010

### Description
뇌 레퍼런스를 등록하는 API 엔드포인트를 구현합니다. 텍스트를 임베딩으로 변환하여 pgvector에 저장합니다.

### Requirements

#### Functional Requirements
1. **POST /api/references/brain**
   - 입력: `{ profileId, label, content }`
   - 처리:
     1. 입력 검증 (label 1-100자, content 최소 10자)
     2. OpenAI 임베딩 생성 (TICKET-010)
     3. DB에 저장 (원본 텍스트 + 임베딩)
   - 출력: 생성된 레퍼런스 객체

2. **GET /api/references/brain?profileId={id}**
   - 입력: profileId (query param)
   - 출력: 해당 프로필의 모든 뇌 레퍼런스 목록
   - 정렬: 최신순 (created_at DESC)

3. **인증 및 권한**
   - Supabase Auth 검증
   - 본인의 프로필만 접근 가능

#### Technical Requirements
- **Framework**: Next.js 14 App Router (Route Handlers)
- **Database**: Supabase (pgvector)
- **Validation**: Zod
- **Error Handling**: Structured error responses

### File Structure
```
src/app/api/references/brain/route.ts
```

### Implementation Details

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/openai/embedding'

// Request schema
const CreateBrainReferenceSchema = z.object({
  profileId: z.string().uuid(),
  label: z.string().min(1).max(100),
  content: z.string().min(10)
})

/**
 * POST /api/references/brain
 * Create a new brain reference with embedding
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Parse and validate request body
    const body = await req.json()
    const { profileId, label, content } = CreateBrainReferenceSchema.parse(body)

    // 2. Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // 3. Verify profile ownership
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, user_id')
      .eq('id', profileId)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    if (profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden: You can only add references to your own profiles' },
        { status: 403 }
      )
    }

    // 4. Generate embedding
    const { embedding, tokenCount } = await generateEmbedding(content)

    // 5. Insert to database
    const { data: brainRef, error: insertError } = await supabase
      .from('brain_references')
      .insert({
        profile_id: profileId,
        label,
        content,
        embedding
      })
      .select()
      .single()

    if (insertError) {
      console.error('Database insert error:', insertError)
      return NextResponse.json(
        { error: 'Failed to save brain reference' },
        { status: 500 }
      )
    }

    // 6. Return success
    return NextResponse.json({
      ...brainRef,
      tokenCount
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Brain reference creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/references/brain?profileId={id}
 * Get all brain references for a profile
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const profileId = searchParams.get('profileId')

    if (!profileId) {
      return NextResponse.json(
        { error: 'profileId is required' },
        { status: 400 }
      )
    }

    // Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify profile ownership
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', profileId)
      .single()

    if (!profile || profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Fetch brain references (without embeddings for performance)
    const { data: brainRefs, error: fetchError } = await supabase
      .from('brain_references')
      .select('id, profile_id, label, content, created_at')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })

    if (fetchError) {
      console.error('Database fetch error:', fetchError)
      return NextResponse.json(
        { error: 'Failed to fetch brain references' },
        { status: 500 }
      )
    }

    return NextResponse.json(brainRefs)

  } catch (error) {
    console.error('Brain reference fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Database Migration

```sql
-- Already defined in Epic Overview
-- Ensure pgvector extension is enabled
CREATE EXTENSION IF NOT EXISTS vector;

-- Create brain_references table
CREATE TABLE IF NOT EXISTS brain_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS brain_embedding_idx ON brain_references
  USING ivfflat (embedding vector_cosine_ops);

-- Create index for profile lookup
CREATE INDEX IF NOT EXISTS brain_profile_idx ON brain_references(profile_id);
```

### Acceptance Criteria
- [ ] POST 요청이 뇌 레퍼런스 생성
- [ ] GET 요청이 프로필의 모든 뇌 레퍼런스 반환
- [ ] 임베딩이 1536차원 벡터로 저장
- [ ] 입력 검증이 정확히 동작
- [ ] 인증되지 않은 사용자 접근 거부 (401)
- [ ] 타인의 프로필 접근 거부 (403)
- [ ] 에러 처리가 적절히 동작

### Testing Checklist
- [ ] 정상적인 뇌 레퍼런스 생성
- [ ] 잘못된 입력으로 생성 시도 (검증 에러)
- [ ] 인증 없이 요청 (401)
- [ ] 타인의 프로필에 생성 시도 (403)
- [ ] 프로필의 뇌 레퍼런스 목록 조회
- [ ] 임베딩이 DB에 정확히 저장되는지 확인

---

## TICKET-012: 레퍼런스 등록 API (손)

**Type**: `api`
**Priority**: High
**Estimated Time**: 4 hours
**Dependencies**: TICKET-010

### Description
손 레퍼런스를 등록하는 API 엔드포인트를 구현합니다. TICKET-011과 유사하지만 `hand_references` 테이블을 사용합니다.

### Requirements

#### Functional Requirements
1. **POST /api/references/hand**
   - 입력: `{ profileId, label, content }`
   - 처리:
     1. 입력 검증 (label 1-100자, content 최소 10자)
     2. OpenAI 임베딩 생성 (TICKET-010)
     3. DB에 저장 (원본 텍스트 + 임베딩)
   - 출력: 생성된 레퍼런스 객체

2. **GET /api/references/hand?profileId={id}**
   - 입력: profileId (query param)
   - 출력: 해당 프로필의 모든 손 레퍼런스 목록
   - 정렬: 최신순 (created_at DESC)

3. **인증 및 권한**
   - Supabase Auth 검증
   - 본인의 프로필만 접근 가능

#### Technical Requirements
- **Framework**: Next.js 14 App Router (Route Handlers)
- **Database**: Supabase (pgvector)
- **Validation**: Zod
- **Error Handling**: Structured error responses

### File Structure
```
src/app/api/references/hand/route.ts
```

### Implementation Details

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/openai/embedding'

// Request schema
const CreateHandReferenceSchema = z.object({
  profileId: z.string().uuid(),
  label: z.string().min(1).max(100),
  content: z.string().min(10)
})

/**
 * POST /api/references/hand
 * Create a new hand reference with embedding
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Parse and validate request body
    const body = await req.json()
    const { profileId, label, content } = CreateHandReferenceSchema.parse(body)

    // 2. Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // 3. Verify profile ownership
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, user_id')
      .eq('id', profileId)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    if (profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden: You can only add references to your own profiles' },
        { status: 403 }
      )
    }

    // 4. Generate embedding
    const { embedding, tokenCount } = await generateEmbedding(content)

    // 5. Insert to database
    const { data: handRef, error: insertError } = await supabase
      .from('hand_references')
      .insert({
        profile_id: profileId,
        label,
        content,
        embedding
      })
      .select()
      .single()

    if (insertError) {
      console.error('Database insert error:', insertError)
      return NextResponse.json(
        { error: 'Failed to save hand reference' },
        { status: 500 }
      )
    }

    // 6. Return success
    return NextResponse.json({
      ...handRef,
      tokenCount
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Hand reference creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/references/hand?profileId={id}
 * Get all hand references for a profile
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const profileId = searchParams.get('profileId')

    if (!profileId) {
      return NextResponse.json(
        { error: 'profileId is required' },
        { status: 400 }
      )
    }

    // Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify profile ownership
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', profileId)
      .single()

    if (!profile || profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Fetch hand references (without embeddings for performance)
    const { data: handRefs, error: fetchError } = await supabase
      .from('hand_references')
      .select('id, profile_id, label, content, created_at')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })

    if (fetchError) {
      console.error('Database fetch error:', fetchError)
      return NextResponse.json(
        { error: 'Failed to fetch hand references' },
        { status: 500 }
      )
    }

    return NextResponse.json(handRefs)

  } catch (error) {
    console.error('Hand reference fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Database Migration

```sql
-- Already defined in Epic Overview
-- Create hand_references table
CREATE TABLE IF NOT EXISTS hand_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS hand_embedding_idx ON hand_references
  USING ivfflat (embedding vector_cosine_ops);

-- Create index for profile lookup
CREATE INDEX IF NOT EXISTS hand_profile_idx ON hand_references(profile_id);
```

### Acceptance Criteria
- [ ] POST 요청이 손 레퍼런스 생성
- [ ] GET 요청이 프로필의 모든 손 레퍼런스 반환
- [ ] 임베딩이 1536차원 벡터로 저장
- [ ] 입력 검증이 정확히 동작
- [ ] 인증되지 않은 사용자 접근 거부 (401)
- [ ] 타인의 프로필 접근 거부 (403)
- [ ] 에러 처리가 적절히 동작

### Testing Checklist
- [ ] 정상적인 손 레퍼런스 생성
- [ ] 잘못된 입력으로 생성 시도 (검증 에러)
- [ ] 인증 없이 요청 (401)
- [ ] 타인의 프로필에 생성 시도 (403)
- [ ] 프로필의 손 레퍼런스 목록 조회
- [ ] 임베딩이 DB에 정확히 저장되는지 확인

---

## TICKET-013: 레퍼런스 목록 조회 및 삭제

**Type**: `api`
**Priority**: Medium
**Estimated Time**: 3 hours
**Dependencies**: TICKET-011, TICKET-012

### Description
개별 레퍼런스를 조회하고 삭제하는 API 엔드포인트를 구현합니다. 뇌/손 레퍼런스 모두 지원합니다.

### Requirements

#### Functional Requirements
1. **GET /api/references/[id]?type=brain|hand**
   - 입력: id (path param), type (query param)
   - 출력: 레퍼런스 상세 정보 (임베딩 제외)

2. **DELETE /api/references/[id]?type=brain|hand**
   - 입력: id (path param), type (query param)
   - 처리: 레퍼런스 삭제
   - 출력: 성공 메시지

3. **인증 및 권한**
   - Supabase Auth 검증
   - 본인의 레퍼런스만 조회/삭제 가능

#### Technical Requirements
- **Framework**: Next.js 14 App Router (Dynamic Routes)
- **Database**: Supabase
- **Error Handling**: 404, 403, 401 처리

### File Structure
```
src/app/api/references/[id]/route.ts
```

### Implementation Details

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

type ReferenceType = 'brain' | 'hand'

/**
 * GET /api/references/[id]?type=brain|hand
 * Get a specific reference by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') as ReferenceType

    if (!type || !['brain', 'hand'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be "brain" or "hand"' },
        { status: 400 }
      )
    }

    // Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch reference
    const tableName = type === 'brain' ? 'brain_references' : 'hand_references'
    const { data: reference, error: fetchError } = await supabase
      .from(tableName)
      .select('id, profile_id, label, content, created_at')
      .eq('id', params.id)
      .single()

    if (fetchError || !reference) {
      return NextResponse.json(
        { error: 'Reference not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', reference.profile_id)
      .single()

    if (!profile || profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    return NextResponse.json(reference)

  } catch (error) {
    console.error('Reference fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/references/[id]?type=brain|hand
 * Delete a specific reference by ID
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') as ReferenceType

    if (!type || !['brain', 'hand'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be "brain" or "hand"' },
        { status: 400 }
      )
    }

    // Authenticate user
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch reference to verify ownership
    const tableName = type === 'brain' ? 'brain_references' : 'hand_references'
    const { data: reference, error: fetchError } = await supabase
      .from(tableName)
      .select('id, profile_id')
      .eq('id', params.id)
      .single()

    if (fetchError || !reference) {
      return NextResponse.json(
        { error: 'Reference not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', reference.profile_id)
      .single()

    if (!profile || profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Delete reference
    const { error: deleteError } = await supabase
      .from(tableName)
      .delete()
      .eq('id', params.id)

    if (deleteError) {
      console.error('Database delete error:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete reference' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Reference deleted successfully'
    })

  } catch (error) {
    console.error('Reference deletion error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Acceptance Criteria
- [ ] GET 요청이 레퍼런스 상세 정보 반환
- [ ] DELETE 요청이 레퍼런스 삭제
- [ ] type 파라미터 검증 (brain/hand만 허용)
- [ ] 존재하지 않는 레퍼런스 접근 시 404
- [ ] 타인의 레퍼런스 접근 시 403
- [ ] 인증되지 않은 사용자 접근 시 401

### Testing Checklist
- [ ] 뇌 레퍼런스 조회
- [ ] 손 레퍼런스 조회
- [ ] 뇌 레퍼런스 삭제
- [ ] 손 레퍼런스 삭제
- [ ] 잘못된 type 파라미터 (400)
- [ ] 존재하지 않는 ID (404)
- [ ] 타인의 레퍼런스 접근 (403)
- [ ] 인증 없이 요청 (401)

---

## Epic Summary

### Ticket Dependencies
```
TICKET-010 (OpenAI Embedding)
    ├─> TICKET-011 (Brain API)
    └─> TICKET-012 (Hand API)
            └─> TICKET-013 (Delete API)

TICKET-009 (UI) depends on TICKET-011, TICKET-012, TICKET-013
```

### Development Order
1. **TICKET-010**: OpenAI Embedding 서비스 (Foundation)
2. **TICKET-011 & TICKET-012**: Brain/Hand API (Parallel)
3. **TICKET-013**: Delete API
4. **TICKET-009**: UI Implementation (Final)

### Total Estimated Time
- TICKET-009: 4 hours
- TICKET-010: 3 hours
- TICKET-011: 4 hours
- TICKET-012: 4 hours
- TICKET-013: 3 hours
- **Total**: 18 hours (2.25 days)

### Success Metrics
- [ ] 사용자가 뇌 레퍼런스를 추가할 수 있음
- [ ] 사용자가 손 레퍼런스를 추가할 수 있음
- [ ] 임베딩이 pgvector에 정확히 저장됨
- [ ] 레퍼런스 목록이 UI에 표시됨
- [ ] 레퍼런스 삭제가 정상 작동
- [ ] 모든 API가 인증/권한 검증 통과
- [ ] OpenAI API 비용이 예상 범위 내 ($0.02/1M tokens)

### Future Enhancements (Out of Scope)
- [ ] 레퍼런스 편집 기능
- [ ] 레퍼런스 검색 기능
- [ ] 벡터 유사도 검색 기능 (AI 생성 시 활용)
- [ ] 레퍼런스 카테고리/태그 기능
- [ ] 배치 임베딩 최적화
