# EPIC-003: 레퍼런스 등록 & 벡터 임베딩

## Epic 개요

- **Epic ID**: EPIC-003
- **Epic 제목**: 레퍼런스 등록 & 벡터 임베딩
- **가중치**: 20%
- **설명**: 뇌/손 레퍼런스 수동 선택 등록, OpenAI 임베딩 생성, pgvector 저장 및 검색

## 핵심 개념

### 뇌 파트 (Brain)
- **역할**: 지식, 내용, 정보를 담는 레퍼런스
- **예시**: 특정 분야 전문 지식, 다루는 주제, 논리 전개 방식

### 손 파트 (Hand)
- **역할**: 말투, 어투, 표현 스타일을 담는 레퍼런스
- **예시**: 문장 구조, 자주 쓰는 표현, 이모지 사용 패턴

## 기술 스택

### AI Framework
- **LangChain**: 스타일 학습 (뇌/손 분리)
- **AI Model**: OpenAI GPT-4
- **임베딩**: OpenAI text-embedding-3-small ($0.02/1M tokens)

### Database
- **Vector Store**: Supabase pgvector
- 뇌/손 레퍼런스 임베딩 저장
- 유사 스타일 검색 가능

## 데이터베이스 스키마

### brain_references (뇌 레퍼런스 - 지식/내용)
```sql
CREATE TABLE brain_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    label VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(1536) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT min_content_length CHECK (LENGTH(content) >= 50)
);

CREATE INDEX idx_brain_references_profile_id ON brain_references(profile_id);
CREATE INDEX idx_brain_references_embedding ON brain_references USING ivfflat (embedding vector_cosine_ops);
```

### hand_references (손 레퍼런스 - 말투/스타일)
```sql
CREATE TABLE hand_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    label VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(1536) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT min_content_length CHECK (LENGTH(content) >= 50)
);

CREATE INDEX idx_hand_references_profile_id ON hand_references(profile_id);
CREATE INDEX idx_hand_references_embedding ON hand_references USING ivfflat (embedding vector_cosine_ops);
```

---

## 티켓 목록

### TASK-003-001: 뇌 레퍼런스 CRUD API 구현

**Priority**: P0 (Critical)
**Estimate**: 5 Story Points
**Dependencies**: TASK-001-001 (Profile 생성)

#### 요구사항
- 뇌 레퍼런스 생성, 조회, 수정, 삭제 API 구현
- 최소 50자 이상 텍스트 검증
- profile_id 기반 권한 검증
- 메타데이터 지원 (출처, 카테고리 등)

#### API 명세

##### 1. 뇌 레퍼런스 생성
```http
POST /api/brain-references
Content-Type: application/json
Authorization: Bearer {token}

{
  "label": "내 글",
  "content": "오늘 카페에서 작업하면서 느낀 점은...",
  "metadata": {
    "category": "일상",
    "source": "블로그"
  }
}

Response 201:
{
  "id": "uuid",
  "profile_id": "uuid",
  "label": "내 글",
  "content": "오늘 카페에서 작업하면서 느낀 점은...",
  "metadata": {
    "category": "일상",
    "source": "블로그"
  },
  "created_at": "2025-01-15T10:30:00Z"
}

Error 400:
{
  "error": "Content must be at least 50 characters"
}

Error 401:
{
  "error": "Unauthorized"
}
```

##### 2. 뇌 레퍼런스 목록 조회
```http
GET /api/brain-references
Authorization: Bearer {token}

Response 200:
{
  "data": [
    {
      "id": "uuid",
      "label": "내 글",
      "content": "오늘 카페에서...",
      "metadata": {},
      "created_at": "2025-01-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

##### 3. 뇌 레퍼런스 단일 조회
```http
GET /api/brain-references/{id}
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "profile_id": "uuid",
  "label": "내 글",
  "content": "오늘 카페에서 작업하면서 느낀 점은...",
  "metadata": {},
  "created_at": "2025-01-15T10:30:00Z"
}

Error 404:
{
  "error": "Brain reference not found"
}
```

##### 4. 뇌 레퍼런스 수정
```http
PUT /api/brain-references/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "label": "내 글 (수정)",
  "content": "오늘 카페에서 작업하면서 느낀 점은... (추가 내용)",
  "metadata": {
    "category": "업무"
  }
}

Response 200:
{
  "id": "uuid",
  "label": "내 글 (수정)",
  "content": "오늘 카페에서 작업하면서 느낀 점은... (추가 내용)",
  "metadata": {
    "category": "업무"
  },
  "updated_at": "2025-01-15T11:00:00Z"
}
```

##### 5. 뇌 레퍼런스 삭제
```http
DELETE /api/brain-references/{id}
Authorization: Bearer {token}

Response 204: No Content

Error 404:
{
  "error": "Brain reference not found"
}
```

#### 비즈니스 로직

1. **생성 시**:
   - JWT 토큰에서 profile_id 추출
   - content 길이 검증 (최소 50자)
   - label 필수값 검증
   - DB에 저장 (embedding은 TASK-003-003에서 처리)

2. **조회 시**:
   - profile_id 기반 필터링 (본인 데이터만 조회)
   - created_at 기준 내림차순 정렬

3. **수정 시**:
   - profile_id 일치 여부 검증 (권한 체크)
   - content 변경 시 길이 재검증
   - embedding 재생성 필요 (TASK-003-003)

4. **삭제 시**:
   - profile_id 일치 여부 검증
   - soft delete vs hard delete 정책 결정 필요

#### TDD 테스트 케이스

```typescript
// tests/brain-references.test.ts

describe('Brain References API', () => {
  describe('POST /api/brain-references', () => {
    it('should create brain reference with valid data', async () => {
      const response = await request(app)
        .post('/api/brain-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          label: '내 글',
          content: 'A'.repeat(50), // 최소 50자
          metadata: { category: '일상' }
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.label).toBe('내 글');
    });

    it('should reject content shorter than 50 characters', async () => {
      const response = await request(app)
        .post('/api/brain-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          label: '내 글',
          content: 'Too short'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('at least 50 characters');
    });

    it('should reject missing label', async () => {
      const response = await request(app)
        .post('/api/brain-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          content: 'A'.repeat(50)
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('label');
    });

    it('should reject unauthorized request', async () => {
      const response = await request(app)
        .post('/api/brain-references')
        .send({
          label: '내 글',
          content: 'A'.repeat(50)
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/brain-references', () => {
    it('should return all brain references for user', async () => {
      const response = await request(app)
        .get('/api/brain-references')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should only return references owned by user', async () => {
      // Create reference for user A
      await createBrainReference(userA, { label: 'A글' });

      // User B should not see user A's reference
      const response = await request(app)
        .get('/api/brain-references')
        .set('Authorization', `Bearer ${userBToken}`);

      expect(response.body.data).not.toContainEqual(
        expect.objectContaining({ label: 'A글' })
      );
    });
  });

  describe('PUT /api/brain-references/:id', () => {
    it('should update brain reference', async () => {
      const created = await createBrainReference(user, { label: '원본' });

      const response = await request(app)
        .put(`/api/brain-references/${created.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ label: '수정' });

      expect(response.status).toBe(200);
      expect(response.body.label).toBe('수정');
    });

    it('should reject update from different user', async () => {
      const created = await createBrainReference(userA, { label: '원본' });

      const response = await request(app)
        .put(`/api/brain-references/${created.id}`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ label: '해킹' });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/brain-references/:id', () => {
    it('should delete brain reference', async () => {
      const created = await createBrainReference(user, { label: '삭제할글' });

      const response = await request(app)
        .delete(`/api/brain-references/${created.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(204);

      // Verify deletion
      const getResponse = await request(app)
        .get(`/api/brain-references/${created.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(getResponse.status).toBe(404);
    });
  });
});
```

#### WebSearch 힌트

```
Search queries for implementation:
1. "Supabase pgvector insert vector data TypeScript 2025"
2. "Next.js API route authentication JWT profile_id 2025"
3. "PostgreSQL CHECK constraint minimum text length 2025"
4. "Supabase RLS policy profile_id authorization 2025"
5. "TypeScript Zod schema validation 50 characters minimum 2025"
```

#### 구현 체크리스트

- [ ] Supabase client 설정
- [ ] API route handlers 구현 (Next.js App Router)
- [ ] Zod schema validation (label, content, metadata)
- [ ] JWT 토큰 검증 및 profile_id 추출
- [ ] RLS policy 설정 (profile_id 기반)
- [ ] 단위 테스트 작성 및 통과
- [ ] 통합 테스트 작성 및 통과
- [ ] API 문서화

---

### TASK-003-002: 손 레퍼런스 CRUD API 구현

**Priority**: P0 (Critical)
**Estimate**: 5 Story Points
**Dependencies**: TASK-001-001 (Profile 생성)

#### 요구사항
- 손 레퍼런스 생성, 조회, 수정, 삭제 API 구현
- 최소 50자 이상 텍스트 검증
- profile_id 기반 권한 검증
- 메타데이터 지원 (어조, 이모지 빈도 등)

#### API 명세

##### 1. 손 레퍼런스 생성
```http
POST /api/hand-references
Content-Type: application/json
Authorization: Bearer {token}

{
  "label": "내 말투",
  "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!!",
  "metadata": {
    "tone": "friendly",
    "emoji_frequency": "high"
  }
}

Response 201:
{
  "id": "uuid",
  "profile_id": "uuid",
  "label": "내 말투",
  "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!!",
  "metadata": {
    "tone": "friendly",
    "emoji_frequency": "high"
  },
  "created_at": "2025-01-15T10:30:00Z"
}

Error 400:
{
  "error": "Content must be at least 50 characters"
}
```

##### 2. 손 레퍼런스 목록 조회
```http
GET /api/hand-references
Authorization: Bearer {token}

Response 200:
{
  "data": [
    {
      "id": "uuid",
      "label": "내 말투",
      "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!!",
      "metadata": {
        "tone": "friendly"
      },
      "created_at": "2025-01-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

##### 3. 손 레퍼런스 단일 조회
```http
GET /api/hand-references/{id}
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "profile_id": "uuid",
  "label": "내 말투",
  "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!!",
  "metadata": {},
  "created_at": "2025-01-15T10:30:00Z"
}

Error 404:
{
  "error": "Hand reference not found"
}
```

##### 4. 손 레퍼런스 수정
```http
PUT /api/hand-references/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "label": "내 말투 (업데이트)",
  "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!! 💪",
  "metadata": {
    "tone": "very_friendly",
    "emoji_frequency": "very_high"
  }
}

Response 200:
{
  "id": "uuid",
  "label": "내 말투 (업데이트)",
  "content": "안녕하세요! 오늘도 좋은 하루 보내세요~ 화이팅!! 💪",
  "metadata": {
    "tone": "very_friendly",
    "emoji_frequency": "very_high"
  },
  "updated_at": "2025-01-15T11:00:00Z"
}
```

##### 5. 손 레퍼런스 삭제
```http
DELETE /api/hand-references/{id}
Authorization: Bearer {token}

Response 204: No Content

Error 404:
{
  "error": "Hand reference not found"
}
```

#### 비즈니스 로직

1. **생성 시**:
   - JWT 토큰에서 profile_id 추출
   - content 길이 검증 (최소 50자)
   - label 필수값 검증
   - 스타일 분석 메타데이터 추출 (선택적):
     - 이모지 빈도
     - 문장 평균 길이
     - 느낌표/물음표 사용 빈도
     - 어조 분석 (formal, casual, friendly 등)
   - DB에 저장

2. **조회 시**:
   - profile_id 기반 필터링 (본인 데이터만 조회)
   - created_at 기준 내림차순 정렬

3. **수정 시**:
   - profile_id 일치 여부 검증
   - content 변경 시 스타일 분석 재수행
   - embedding 재생성 필요 (TASK-003-003)

4. **삭제 시**:
   - profile_id 일치 여부 검증
   - 연관된 임베딩 데이터도 삭제

#### TDD 테스트 케이스

```typescript
// tests/hand-references.test.ts

describe('Hand References API', () => {
  describe('POST /api/hand-references', () => {
    it('should create hand reference with valid data', async () => {
      const response = await request(app)
        .post('/api/hand-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          label: '내 말투',
          content: '안녕하세요! '.repeat(10), // 최소 50자
          metadata: { tone: 'friendly' }
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.label).toBe('내 말투');
    });

    it('should reject content shorter than 50 characters', async () => {
      const response = await request(app)
        .post('/api/hand-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          label: '내 말투',
          content: '짧은 글'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('at least 50 characters');
    });

    it('should auto-analyze style metadata', async () => {
      const response = await request(app)
        .post('/api/hand-references')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          label: '내 말투',
          content: '안녕하세요!! 오늘도 좋은 하루!!🎉 화이팅!!💪'.repeat(2)
        });

      expect(response.status).toBe(201);
      expect(response.body.metadata).toHaveProperty('emoji_frequency');
      expect(response.body.metadata.emoji_frequency).toBeGreaterThan(0);
    });
  });

  describe('GET /api/hand-references', () => {
    it('should return all hand references for user', async () => {
      const response = await request(app)
        .get('/api/hand-references')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should filter by metadata tone', async () => {
      await createHandReference(user, {
        label: '친근',
        metadata: { tone: 'friendly' }
      });
      await createHandReference(user, {
        label: '격식',
        metadata: { tone: 'formal' }
      });

      const response = await request(app)
        .get('/api/hand-references?tone=friendly')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].label).toBe('친근');
    });
  });

  describe('PUT /api/hand-references/:id', () => {
    it('should update hand reference and reanalyze style', async () => {
      const created = await createHandReference(user, {
        label: '원본',
        content: '안녕'.repeat(25)
      });

      const response = await request(app)
        .put(`/api/hand-references/${created.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          content: '안녕하세요!!'.repeat(10)
        });

      expect(response.status).toBe(200);
      expect(response.body.metadata.emoji_frequency).toBeDefined();
    });
  });

  describe('DELETE /api/hand-references/:id', () => {
    it('should delete hand reference and associated embeddings', async () => {
      const created = await createHandReference(user, { label: '삭제할말투' });

      const response = await request(app)
        .delete(`/api/hand-references/${created.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(204);
    });
  });
});
```

#### WebSearch 힌트

```
Search queries for implementation:
1. "Natural language style analysis emoji frequency TypeScript 2025"
2. "Korean text tone analysis formal casual friendly 2025"
3. "Sentence length average calculation NLP JavaScript 2025"
4. "Supabase JSONB query filter metadata PostgreSQL 2025"
5. "Text pattern matching exclamation marks frequency 2025"
```

#### 구현 체크리스트

- [ ] API route handlers 구현
- [ ] Zod schema validation
- [ ] 스타일 분석 유틸리티 함수 작성
  - [ ] 이모지 빈도 계산
  - [ ] 문장 길이 분석
  - [ ] 느낌표/물음표 빈도
  - [ ] 어조 판단 로직
- [ ] JWT 인증 미들웨어
- [ ] RLS policy 설정
- [ ] 단위 테스트 통과
- [ ] 통합 테스트 통과
- [ ] API 문서화

---

### TASK-003-003: OpenAI 임베딩 생성 서비스 구현

**Priority**: P0 (Critical)
**Estimate**: 8 Story Points
**Dependencies**: TASK-003-001, TASK-003-002

#### 요구사항
- OpenAI text-embedding-3-small 모델 사용
- 뇌/손 레퍼런스 저장 시 자동 임베딩 생성
- 임베딩 벡터 1536 차원
- 에러 처리 및 재시도 로직
- 비용 최적화 (토큰 수 제한)

#### API 명세

##### Internal Service API
```typescript
// services/embedding.service.ts

interface EmbeddingInput {
  text: string;
  type: 'brain' | 'hand';
}

interface EmbeddingOutput {
  embedding: number[]; // 1536 dimensions
  model: string;
  tokens_used: number;
}

class EmbeddingService {
  async generateEmbedding(input: EmbeddingInput): Promise<EmbeddingOutput>;
  async batchGenerateEmbeddings(inputs: EmbeddingInput[]): Promise<EmbeddingOutput[]>;
}
```

##### OpenAI API 호출
```typescript
// Example usage
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const response = await openai.embeddings.create({
  model: 'text-embedding-3-small',
  input: '오늘 카페에서 작업하면서 느낀 점은...',
  encoding_format: 'float',
});

const embedding = response.data[0].embedding; // number[1536]
```

#### 비즈니스 로직

1. **임베딩 생성 프로세스**:
   ```
   뇌/손 레퍼런스 저장 요청
   → 텍스트 전처리 (공백 제거, 정규화)
   → 토큰 수 확인 (최대 8191 토큰)
   → OpenAI API 호출
   → 임베딩 벡터 추출 (1536차원)
   → DB에 저장 (pgvector)
   → 성공 응답
   ```

2. **텍스트 전처리**:
   - 앞뒤 공백 제거
   - 연속된 공백 하나로 통일
   - 특수문자 정규화
   - 최대 길이 제한 (8000자, 약 8000 토큰)

3. **에러 처리**:
   - Rate limit 초과: 지수 백오프 재시도 (최대 3회)
   - API 키 오류: 즉시 실패, 관리자 알림
   - 네트워크 오류: 재시도 (최대 3회)
   - 토큰 초과: 텍스트 분할 또는 에러 반환

4. **비용 최적화**:
   - 동일 텍스트 중복 체크 (캐싱)
   - 배치 처리 지원 (최대 100개)
   - 월별 토큰 사용량 모니터링

#### 통합 플로우

```typescript
// api/brain-references/route.ts

import { EmbeddingService } from '@/services/embedding.service';

export async POST(request: Request) {
  const { label, content, metadata } = await request.json();
  const profileId = await getProfileIdFromToken(request);

  // 1. Validate content
  if (content.length < 50) {
    return NextResponse.json({ error: 'Content too short' }, { status: 400 });
  }

  // 2. Generate embedding
  const embeddingService = new EmbeddingService();
  const { embedding, tokens_used } = await embeddingService.generateEmbedding({
    text: content,
    type: 'brain'
  });

  // 3. Save to database
  const { data, error } = await supabase
    .from('brain_references')
    .insert({
      profile_id: profileId,
      label,
      content,
      embedding,
      metadata: {
        ...metadata,
        tokens_used,
        embedding_model: 'text-embedding-3-small'
      }
    })
    .select()
    .single();

  if (error) throw error;

  return NextResponse.json(data, { status: 201 });
}
```

#### TDD 테스트 케이스

```typescript
// tests/embedding.service.test.ts

describe('EmbeddingService', () => {
  let embeddingService: EmbeddingService;

  beforeEach(() => {
    embeddingService = new EmbeddingService();
  });

  describe('generateEmbedding', () => {
    it('should generate 1536-dimensional embedding vector', async () => {
      const result = await embeddingService.generateEmbedding({
        text: '테스트 텍스트입니다. '.repeat(10),
        type: 'brain'
      });

      expect(result.embedding).toHaveLength(1536);
      expect(result.model).toBe('text-embedding-3-small');
      expect(result.tokens_used).toBeGreaterThan(0);
    });

    it('should handle Korean text correctly', async () => {
      const result = await embeddingService.generateEmbedding({
        text: '안녕하세요! 오늘 날씨가 정말 좋네요. '.repeat(10),
        type: 'hand'
      });

      expect(result.embedding).toHaveLength(1536);
      expect(result.embedding.every(v => typeof v === 'number')).toBe(true);
    });

    it('should preprocess text before embedding', async () => {
      const result = await embeddingService.generateEmbedding({
        text: '  텍스트   앞뒤   공백   제거  '.repeat(10),
        type: 'brain'
      });

      expect(result.embedding).toHaveLength(1536);
    });

    it('should reject text exceeding token limit', async () => {
      const longText = 'A'.repeat(50000); // 토큰 제한 초과

      await expect(
        embeddingService.generateEmbedding({
          text: longText,
          type: 'brain'
        })
      ).rejects.toThrow('Text exceeds token limit');
    });

    it('should retry on rate limit error', async () => {
      // Mock OpenAI to throw rate limit error first, then succeed
      const mockOpenAI = jest.spyOn(openai.embeddings, 'create')
        .mockRejectedValueOnce(new Error('Rate limit exceeded'))
        .mockResolvedValueOnce({
          data: [{ embedding: new Array(1536).fill(0.1) }],
          model: 'text-embedding-3-small',
          usage: { total_tokens: 10 }
        });

      const result = await embeddingService.generateEmbedding({
        text: '재시도 테스트',
        type: 'brain'
      });

      expect(mockOpenAI).toHaveBeenCalledTimes(2);
      expect(result.embedding).toHaveLength(1536);
    });

    it('should fail after max retries', async () => {
      const mockOpenAI = jest.spyOn(openai.embeddings, 'create')
        .mockRejectedValue(new Error('Rate limit exceeded'));

      await expect(
        embeddingService.generateEmbedding({
          text: '실패 테스트',
          type: 'brain'
        })
      ).rejects.toThrow('Rate limit exceeded');

      expect(mockOpenAI).toHaveBeenCalledTimes(3); // max retries
    });
  });

  describe('batchGenerateEmbeddings', () => {
    it('should generate embeddings for multiple texts', async () => {
      const inputs = [
        { text: '첫 번째 텍스트', type: 'brain' as const },
        { text: '두 번째 텍스트', type: 'hand' as const },
        { text: '세 번째 텍스트', type: 'brain' as const }
      ];

      const results = await embeddingService.batchGenerateEmbeddings(inputs);

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result.embedding).toHaveLength(1536);
      });
    });

    it('should reject batch exceeding 100 items', async () => {
      const inputs = Array(101).fill(null).map((_, i) => ({
        text: `텍스트 ${i}`,
        type: 'brain' as const
      }));

      await expect(
        embeddingService.batchGenerateEmbeddings(inputs)
      ).rejects.toThrow('Batch size exceeds limit');
    });
  });

  describe('cost tracking', () => {
    it('should track total tokens used', async () => {
      const result = await embeddingService.generateEmbedding({
        text: '비용 추적 테스트',
        type: 'brain'
      });

      expect(result.tokens_used).toBeGreaterThan(0);

      // Verify cost calculation (text-embedding-3-small: $0.02/1M tokens)
      const estimatedCost = (result.tokens_used / 1_000_000) * 0.02;
      expect(estimatedCost).toBeLessThan(0.001); // Very small for single request
    });
  });
});

// Integration test
describe('Brain Reference with Embedding', () => {
  it('should create brain reference with embedding', async () => {
    const response = await request(app)
      .post('/api/brain-references')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        label: '테스트 뇌',
        content: '임베딩 통합 테스트입니다. '.repeat(10)
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');

    // Verify embedding in database
    const { data } = await supabase
      .from('brain_references')
      .select('embedding')
      .eq('id', response.body.id)
      .single();

    expect(data.embedding).toHaveLength(1536);
  });
});
```

#### WebSearch 힌트

```
Search queries for implementation:
1. "OpenAI text-embedding-3-small API usage TypeScript 2025"
2. "Exponential backoff retry logic rate limit handling 2025"
3. "Token counting OpenAI tiktoken JavaScript 2025"
4. "Supabase pgvector insert float array PostgreSQL 2025"
5. "OpenAI embeddings batch processing optimization 2025"
6. "Text preprocessing normalization Korean NLP 2025"
```

#### 구현 체크리스트

- [ ] OpenAI SDK 설치 및 설정
- [ ] EmbeddingService 클래스 구현
  - [ ] generateEmbedding 메서드
  - [ ] batchGenerateEmbeddings 메서드
  - [ ] 텍스트 전처리 유틸
  - [ ] 토큰 카운팅 유틸
- [ ] 재시도 로직 (지수 백오프)
- [ ] 에러 핸들링
- [ ] 비용 추적 로깅
- [ ] 환경 변수 설정 (OPENAI_API_KEY)
- [ ] 단위 테스트 통과
- [ ] 통합 테스트 통과
- [ ] API 문서화

---

### TASK-003-004: pgvector 저장 및 유사도 검색 구현

**Priority**: P0 (Critical)
**Estimate**: 8 Story Points
**Dependencies**: TASK-003-003

#### 요구사항
- pgvector 확장 활성화
- 임베딩 벡터 저장
- 코사인 유사도 기반 검색
- IVFFlat 인덱스 최적화
- 상위 K개 결과 반환

#### 데이터베이스 설정

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify vector type
SELECT typname FROM pg_type WHERE typname = 'vector';

-- Create IVFFlat index for brain_references
CREATE INDEX idx_brain_references_embedding
ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Create IVFFlat index for hand_references
CREATE INDEX idx_hand_references_embedding
ON hand_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Analyze tables for better query planning
ANALYZE brain_references;
ANALYZE hand_references;
```

#### API 명세

##### 1. 뇌 레퍼런스 유사도 검색
```http
POST /api/brain-references/search
Content-Type: application/json
Authorization: Bearer {token}

{
  "query": "AI와 머신러닝의 차이점",
  "top_k": 5,
  "min_similarity": 0.7
}

Response 200:
{
  "results": [
    {
      "id": "uuid",
      "label": "AI 전문가 글",
      "content": "인공지능과 머신러닝은...",
      "similarity": 0.92,
      "metadata": {
        "category": "기술"
      }
    },
    {
      "id": "uuid",
      "label": "내 기술 블로그",
      "content": "머신러닝의 기본 개념...",
      "similarity": 0.85,
      "metadata": {}
    }
  ],
  "query_tokens": 15,
  "search_time_ms": 45
}
```

##### 2. 손 레퍼런스 유사도 검색
```http
POST /api/hand-references/search
Content-Type: application/json
Authorization: Bearer {token}

{
  "query": "친근하고 재밌는 말투로",
  "top_k": 3,
  "min_similarity": 0.6
}

Response 200:
{
  "results": [
    {
      "id": "uuid",
      "label": "유튜버 말투",
      "content": "안녕하세요 여러분! 오늘은...",
      "similarity": 0.88,
      "metadata": {
        "tone": "friendly",
        "emoji_frequency": "high"
      }
    }
  ],
  "query_tokens": 10,
  "search_time_ms": 38
}
```

##### 3. 하이브리드 검색 (뇌 + 손 동시)
```http
POST /api/references/hybrid-search
Content-Type: application/json
Authorization: Bearer {token}

{
  "content_query": "블록체인 기술 설명",
  "style_query": "전문적이지만 쉽게 설명하는 말투",
  "top_k": 3
}

Response 200:
{
  "brain_results": [
    {
      "id": "uuid",
      "label": "블록체인 전문가",
      "similarity": 0.91
    }
  ],
  "hand_results": [
    {
      "id": "uuid",
      "label": "교육자 말투",
      "similarity": 0.87
    }
  ],
  "combined_tokens": 25
}
```

#### 비즈니스 로직

1. **검색 프로세스**:
   ```
   사용자 검색 쿼리
   → OpenAI 임베딩 생성 (TASK-003-003)
   → pgvector 코사인 유사도 검색
   → 유사도 임계값 필터링 (min_similarity)
   → 상위 K개 결과 반환
   → 성능 메트릭 로깅
   ```

2. **유사도 계산**:
   - 코사인 유사도: `1 - (embedding <=> query_embedding)`
   - 범위: 0.0 (완전 다름) ~ 1.0 (완전 동일)
   - 기본 임계값: 0.7 (70% 이상 유사)

3. **인덱스 최적화**:
   - IVFFlat: 대규모 벡터 검색 최적화
   - lists 파라미터: 데이터 크기에 따라 조정
     - 1,000개 미만: lists=10
     - 1,000~10,000개: lists=100
     - 10,000개 이상: lists=1000
   - 정기적 ANALYZE 실행으로 쿼리 플래너 최적화

4. **성능 최적화**:
   - 쿼리 임베딩 캐싱 (동일 쿼리 반복 시)
   - profile_id 필터링 먼저 수행
   - LIMIT 절로 결과 제한
   - 인덱스 힌트 사용

#### 구현 예시

```typescript
// services/vector-search.service.ts

import { SupabaseClient } from '@supabase/supabase-js';
import { EmbeddingService } from './embedding.service';

interface SearchOptions {
  query: string;
  top_k?: number;
  min_similarity?: number;
  profile_id: string;
}

interface SearchResult {
  id: string;
  label: string;
  content: string;
  similarity: number;
  metadata: Record<string, any>;
}

class VectorSearchService {
  constructor(
    private supabase: SupabaseClient,
    private embeddingService: EmbeddingService
  ) {}

  async searchBrainReferences(options: SearchOptions): Promise<SearchResult[]> {
    const { query, top_k = 5, min_similarity = 0.7, profile_id } = options;

    // 1. Generate query embedding
    const { embedding } = await this.embeddingService.generateEmbedding({
      text: query,
      type: 'brain'
    });

    // 2. Perform vector similarity search
    const { data, error } = await this.supabase.rpc('search_brain_references', {
      query_embedding: embedding,
      match_threshold: min_similarity,
      match_count: top_k,
      filter_profile_id: profile_id
    });

    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      label: row.label,
      content: row.content,
      similarity: row.similarity,
      metadata: row.metadata
    }));
  }

  async searchHandReferences(options: SearchOptions): Promise<SearchResult[]> {
    const { query, top_k = 5, min_similarity = 0.7, profile_id } = options;

    const { embedding } = await this.embeddingService.generateEmbedding({
      text: query,
      type: 'hand'
    });

    const { data, error } = await this.supabase.rpc('search_hand_references', {
      query_embedding: embedding,
      match_threshold: min_similarity,
      match_count: top_k,
      filter_profile_id: profile_id
    });

    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      label: row.label,
      content: row.content,
      similarity: row.similarity,
      metadata: row.metadata
    }));
  }
}
```

#### PostgreSQL 함수 (RPC)

```sql
-- Brain references search function
CREATE OR REPLACE FUNCTION search_brain_references(
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT,
  filter_profile_id UUID
)
RETURNS TABLE (
  id UUID,
  label VARCHAR(100),
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    br.id,
    br.label,
    br.content,
    br.metadata,
    1 - (br.embedding <=> query_embedding) AS similarity
  FROM brain_references br
  WHERE br.profile_id = filter_profile_id
    AND 1 - (br.embedding <=> query_embedding) >= match_threshold
  ORDER BY br.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Hand references search function
CREATE OR REPLACE FUNCTION search_hand_references(
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT,
  filter_profile_id UUID
)
RETURNS TABLE (
  id UUID,
  label VARCHAR(100),
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    hr.id,
    hr.label,
    hr.content,
    hr.metadata,
    1 - (hr.embedding <=> query_embedding) AS similarity
  FROM hand_references hr
  WHERE hr.profile_id = filter_profile_id
    AND 1 - (hr.embedding <=> query_embedding) >= match_threshold
  ORDER BY hr.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

#### TDD 테스트 케이스

```typescript
// tests/vector-search.service.test.ts

describe('VectorSearchService', () => {
  let vectorSearchService: VectorSearchService;
  let testProfileId: string;

  beforeEach(async () => {
    // Setup test data
    testProfileId = await createTestProfile();

    // Insert test brain references with embeddings
    await insertBrainReference({
      profile_id: testProfileId,
      label: 'AI 기술',
      content: '인공지능은 컴퓨터가 인간처럼 학습하고 판단하는 기술입니다.'
    });

    await insertBrainReference({
      profile_id: testProfileId,
      label: '요리 레시피',
      content: '김치찌개 만드는 법: 돼지고기를 먼저 볶고...'
    });
  });

  describe('searchBrainReferences', () => {
    it('should find similar brain references', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '머신러닝과 AI에 대해 알려줘',
        top_k: 5,
        profile_id: testProfileId
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].label).toBe('AI 기술');
      expect(results[0].similarity).toBeGreaterThan(0.7);
    });

    it('should filter by minimum similarity', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '인공지능 설명',
        top_k: 10,
        min_similarity: 0.8,
        profile_id: testProfileId
      });

      results.forEach(result => {
        expect(result.similarity).toBeGreaterThanOrEqual(0.8);
      });
    });

    it('should return top K results', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '아무 쿼리나',
        top_k: 3,
        profile_id: testProfileId
      });

      expect(results.length).toBeLessThanOrEqual(3);
    });

    it('should only return user own references', async () => {
      const otherUserId = await createTestProfile();
      await insertBrainReference({
        profile_id: otherUserId,
        label: '타인 글',
        content: 'AI 관련 내용...'
      });

      const results = await vectorSearchService.searchBrainReferences({
        query: 'AI',
        top_k: 10,
        profile_id: testProfileId
      });

      results.forEach(result => {
        expect(result.label).not.toBe('타인 글');
      });
    });

    it('should return results ordered by similarity', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '인공지능',
        top_k: 5,
        profile_id: testProfileId
      });

      for (let i = 1; i < results.length; i++) {
        expect(results[i - 1].similarity).toBeGreaterThanOrEqual(
          results[i].similarity
        );
      }
    });
  });

  describe('searchHandReferences', () => {
    beforeEach(async () => {
      await insertHandReference({
        profile_id: testProfileId,
        label: '친근한 말투',
        content: '안녕하세요! 오늘도 좋은 하루 보내세요~ 😊'
      });

      await insertHandReference({
        profile_id: testProfileId,
        label: '격식 있는 말투',
        content: '안녕하십니까. 귀하의 의견을 경청하겠습니다.'
      });
    });

    it('should find similar style references', async () => {
      const results = await vectorSearchService.searchHandReferences({
        query: '밝고 친근한 스타일로',
        top_k: 5,
        profile_id: testProfileId
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].label).toBe('친근한 말투');
    });

    it('should distinguish different tones', async () => {
      const casualResults = await vectorSearchService.searchHandReferences({
        query: '편하고 재밌게',
        top_k: 1,
        profile_id: testProfileId
      });

      const formalResults = await vectorSearchService.searchHandReferences({
        query: '공손하고 격식있게',
        top_k: 1,
        profile_id: testProfileId
      });

      expect(casualResults[0].label).toBe('친근한 말투');
      expect(formalResults[0].label).toBe('격식 있는 말투');
    });
  });

  describe('performance', () => {
    it('should complete search within 100ms', async () => {
      const startTime = Date.now();

      await vectorSearchService.searchBrainReferences({
        query: '테스트 쿼리',
        top_k: 5,
        profile_id: testProfileId
      });

      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(100);
    });

    it('should handle large result sets efficiently', async () => {
      // Insert 100 references
      for (let i = 0; i < 100; i++) {
        await insertBrainReference({
          profile_id: testProfileId,
          label: `Reference ${i}`,
          content: `Content ${i} `.repeat(20)
        });
      }

      const startTime = Date.now();
      const results = await vectorSearchService.searchBrainReferences({
        query: '테스트',
        top_k: 50,
        profile_id: testProfileId
      });
      const duration = Date.now() - startTime;

      expect(results.length).toBeLessThanOrEqual(50);
      expect(duration).toBeLessThan(200); // Should still be fast
    });
  });

  describe('edge cases', () => {
    it('should handle empty query gracefully', async () => {
      await expect(
        vectorSearchService.searchBrainReferences({
          query: '',
          top_k: 5,
          profile_id: testProfileId
        })
      ).rejects.toThrow('Query cannot be empty');
    });

    it('should return empty array when no matches above threshold', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '완전히 관련 없는 주제',
        top_k: 5,
        min_similarity: 0.95,
        profile_id: testProfileId
      });

      expect(results).toEqual([]);
    });

    it('should handle Korean text queries correctly', async () => {
      const results = await vectorSearchService.searchBrainReferences({
        query: '한글로 작성된 쿼리입니다',
        top_k: 5,
        profile_id: testProfileId
      });

      expect(Array.isArray(results)).toBe(true);
    });
  });
});
```

#### WebSearch 힌트

```
Search queries for implementation:
1. "Supabase pgvector cosine similarity search TypeScript 2025"
2. "PostgreSQL IVFFlat index optimization lists parameter 2025"
3. "pgvector RPC function similarity threshold filtering 2025"
4. "Vector database search performance optimization 2025"
5. "Supabase edge functions vector similarity search 2025"
6. "pgvector distance operators <=> <#> <-> explained 2025"
```

#### 구현 체크리스트

- [ ] pgvector 확장 활성화 확인
- [ ] IVFFlat 인덱스 생성
- [ ] PostgreSQL RPC 함수 작성
  - [ ] search_brain_references
  - [ ] search_hand_references
- [ ] VectorSearchService 클래스 구현
- [ ] API 엔드포인트 생성
  - [ ] POST /api/brain-references/search
  - [ ] POST /api/hand-references/search
  - [ ] POST /api/references/hybrid-search
- [ ] 유사도 임계값 검증
- [ ] 성능 메트릭 로깅
- [ ] 단위 테스트 통과
- [ ] 통합 테스트 통과
- [ ] 성능 테스트 (100ms 이내)
- [ ] API 문서화

---

### TASK-003-005: 레퍼런스 관리 UI 구현

**Priority**: P1 (High)
**Estimate**: 8 Story Points
**Dependencies**: TASK-003-001, TASK-003-002

#### 요구사항
- 뇌/손 레퍼런스 목록 표시
- 새 레퍼런스 추가 폼
- 레퍼런스 편집/삭제 기능
- 레퍼런스 미리보기
- 반응형 디자인

#### UI 컴포넌트 구조

```
app/
├── references/
│   ├── page.tsx                    # 메인 레퍼런스 관리 페이지
│   └── components/
│       ├── BrainReferenceList.tsx  # 뇌 레퍼런스 목록
│       ├── HandReferenceList.tsx   # 손 레퍼런스 목록
│       ├── ReferenceCard.tsx       # 개별 레퍼런스 카드
│       ├── AddReferenceForm.tsx    # 레퍼런스 추가 폼
│       └── ReferencePreview.tsx    # 미리보기 모달
```

#### 화면 설계

##### 1. 메인 레퍼런스 관리 페이지
```tsx
// app/references/page.tsx

export default function ReferencesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">레퍼런스 관리</h1>

      {/* 뇌 레퍼런스 섹션 */}
      <section className="mb-12">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">
            뇌 레퍼런스 (지식/내용)
          </h2>
          <AddBrainReferenceButton />
        </div>
        <BrainReferenceList />
      </section>

      {/* 손 레퍼런스 섹션 */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">
            손 레퍼런스 (말투/스타일)
          </h2>
          <AddHandReferenceButton />
        </div>
        <HandReferenceList />
      </section>
    </div>
  );
}
```

##### 2. 레퍼런스 카드 컴포넌트
```tsx
// app/references/components/ReferenceCard.tsx

interface ReferenceCardProps {
  reference: {
    id: string;
    label: string;
    content: string;
    metadata?: Record<string, any>;
    created_at: string;
  };
  type: 'brain' | 'hand';
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ReferenceCard({
  reference,
  type,
  onEdit,
  onDelete
}: ReferenceCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
      {/* 헤더 */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{reference.label}</span>
          <span className={`px-2 py-1 text-xs rounded ${
            type === 'brain'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-green-100 text-green-800'
          }`}>
            {type === 'brain' ? '뇌' : '손'}
          </span>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(reference.id)}
            className="text-gray-600 hover:text-blue-600"
          >
            수정
          </button>
          <button
            onClick={() => onDelete(reference.id)}
            className="text-gray-600 hover:text-red-600"
          >
            삭제
          </button>
        </div>
      </div>

      {/* 내용 미리보기 */}
      <p className="text-gray-700 line-clamp-2 mb-3">
        {reference.content}
      </p>

      {/* 메타데이터 */}
      {reference.metadata && (
        <div className="flex gap-2 mb-3">
          {Object.entries(reference.metadata).map(([key, value]) => (
            <span
              key={key}
              className="text-xs bg-gray-100 px-2 py-1 rounded"
            >
              {key}: {value}
            </span>
          ))}
        </div>
      )}

      {/* 하단 정보 */}
      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>{new Date(reference.created_at).toLocaleDateString()}</span>
        <button
          onClick={() => setShowPreview(true)}
          className="text-blue-600 hover:underline"
        >
          전체 보기
        </button>
      </div>

      {/* 미리보기 모달 */}
      {showPreview && (
        <ReferencePreview
          reference={reference}
          type={type}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}
```

##### 3. 레퍼런스 추가 폼
```tsx
// app/references/components/AddReferenceForm.tsx

interface AddReferenceFormProps {
  type: 'brain' | 'hand';
  onSuccess: () => void;
  onCancel: () => void;
}

export function AddReferenceForm({
  type,
  onSuccess,
  onCancel
}: AddReferenceFormProps) {
  const [label, setLabel] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (content.length < 50) {
      setError('최소 50자 이상 입력해주세요');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const endpoint = type === 'brain'
        ? '/api/brain-references'
        : '/api/hand-references';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, content })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '저장 실패');
      }

      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          레이블 (예: 내 글, A 전문가)
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full border rounded px-3 py-2"
          placeholder="누구 글인가요?"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          텍스트 (최소 50자)
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full border rounded px-3 py-2 h-40"
          placeholder="텍스트를 붙여넣으세요"
          required
        />
        <div className="text-sm text-gray-500 mt-1">
          {content.length} / 50자 이상
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-sm">{error}</div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting || content.length < 50}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? '저장 중...' : `${type === 'brain' ? '뇌' : '손'}에 추가`}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border rounded hover:bg-gray-50"
        >
          취소
        </button>
      </div>
    </form>
  );
}
```

#### 테스트 케이스

```typescript
// tests/components/ReferenceCard.test.tsx

describe('ReferenceCard', () => {
  const mockBrainReference = {
    id: '123',
    label: '내 글',
    content: '테스트 내용입니다. '.repeat(10),
    metadata: { category: '일상' },
    created_at: '2025-01-15T10:00:00Z'
  };

  it('should render brain reference card', () => {
    render(
      <ReferenceCard
        reference={mockBrainReference}
        type="brain"
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText('내 글')).toBeInTheDocument();
    expect(screen.getByText('뇌')).toBeInTheDocument();
  });

  it('should call onEdit when edit button clicked', () => {
    const onEdit = jest.fn();
    render(
      <ReferenceCard
        reference={mockBrainReference}
        type="brain"
        onEdit={onEdit}
        onDelete={jest.fn()}
      />
    );

    fireEvent.click(screen.getByText('수정'));
    expect(onEdit).toHaveBeenCalledWith('123');
  });

  it('should show preview modal when "전체 보기" clicked', () => {
    render(
      <ReferenceCard
        reference={mockBrainReference}
        type="brain"
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    fireEvent.click(screen.getByText('전체 보기'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('AddReferenceForm', () => {
  it('should show error for content shorter than 50 chars', async () => {
    render(
      <AddReferenceForm
        type="brain"
        onSuccess={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('누구 글인가요?'), {
      target: { value: '테스트' }
    });
    fireEvent.change(screen.getByPlaceholderText('텍스트를 붙여넣으세요'), {
      target: { value: '짧은 글' }
    });

    fireEvent.click(screen.getByText('뇌에 추가'));

    expect(await screen.findByText('최소 50자 이상 입력해주세요')).toBeInTheDocument();
  });

  it('should submit successfully with valid data', async () => {
    const onSuccess = jest.fn();

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: '123' })
      })
    ) as jest.Mock;

    render(
      <AddReferenceForm
        type="brain"
        onSuccess={onSuccess}
        onCancel={jest.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('누구 글인가요?'), {
      target: { value: '내 글' }
    });
    fireEvent.change(screen.getByPlaceholderText('텍스트를 붙여넣으세요'), {
      target: { value: 'A'.repeat(50) }
    });

    fireEvent.click(screen.getByText('뇌에 추가'));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });
});
```

#### WebSearch 힌트

```
Search queries for implementation:
1. "React Server Components form submission Next.js 14 2025"
2. "TailwindCSS modal dialog component responsive 2025"
3. "React hook form validation Zod integration 2025"
4. "Next.js API route client-side fetch authentication 2025"
5. "React state management useReducer vs useState 2025"
```

#### 구현 체크리스트

- [ ] 페이지 레이아웃 구현
- [ ] BrainReferenceList 컴포넌트
- [ ] HandReferenceList 컴포넌트
- [ ] ReferenceCard 컴포넌트
- [ ] AddReferenceForm 컴포넌트
- [ ] ReferencePreview 모달
- [ ] 편집/삭제 확인 다이얼로그
- [ ] 로딩 상태 UI
- [ ] 에러 상태 UI
- [ ] 반응형 디자인 (모바일 대응)
- [ ] 컴포넌트 단위 테스트
- [ ] E2E 테스트 (Playwright)
- [ ] 접근성 검증 (ARIA)

---

## 구현 순서 및 우선순위

### Phase 1: 기본 CRUD (Week 1)
1. TASK-003-001: 뇌 레퍼런스 CRUD API
2. TASK-003-002: 손 레퍼런스 CRUD API

### Phase 2: AI 임베딩 통합 (Week 2)
3. TASK-003-003: OpenAI 임베딩 생성 서비스
4. TASK-003-004: pgvector 저장 및 검색

### Phase 3: UI 구현 (Week 3)
5. TASK-003-005: 레퍼런스 관리 UI

---

## 성공 지표

- [ ] 뇌/손 레퍼런스 CRUD API 100% 동작
- [ ] OpenAI 임베딩 생성 성공률 99.9%
- [ ] 벡터 검색 응답 시간 < 100ms
- [ ] UI 반응 속도 < 200ms
- [ ] 테스트 커버리지 > 80%
- [ ] API 문서화 완료
- [ ] 사용자 레퍼런스 평균 10개 이상 등록

---

## 기술 부채 및 개선 사항

1. **임베딩 캐싱**: 동일 텍스트 중복 임베딩 방지
2. **배치 처리**: 대량 레퍼런스 등록 시 성능 최적화
3. **임베딩 버전 관리**: 모델 업그레이드 시 마이그레이션 전략
4. **검색 결과 설명**: 왜 이 레퍼런스가 선택되었는지 설명 제공
5. **자동 분류**: 뇌/손 자동 분류 ML 모델 검토

---

## 참고 자료

- [OpenAI Embeddings API](https://platform.openai.com/docs/guides/embeddings)
- [pgvector GitHub](https://github.com/pgvector/pgvector)
- [Supabase Vector Search](https://supabase.com/docs/guides/ai/vector-search)
- [LangChain Document Loaders](https://js.langchain.com/docs/modules/data_connection/document_loaders/)
