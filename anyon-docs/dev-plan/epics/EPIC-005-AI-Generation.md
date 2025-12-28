# EPIC-005: AI 글 생성 엔진 (25% 비중)

> LangChain + GPT-4를 활용한 플랫폼별 콘텐츠 생성

**참조**: PRD.md 라인 61-68, 70-86

---

## TICKET-013: LangChain 프롬프트 템플릿 설계

**Type**: `api`
**Priority**: P0
**Estimated Effort**: 4시간

### 📋 Description

LangChain 통합, 플랫폼별 프롬프트 템플릿 작성

**참조**: Architecture.md 라인 121-132

### Implementation

**src/lib/langchain/templates.ts**:

```typescript
import { ChatPromptTemplate } from '@langchain/core/prompts'

export const platformPrompts = {
  instagram: ChatPromptTemplate.fromMessages([
    [
      'system',
      `You are an Instagram content creator. Generate engaging posts that:
- Use short, emotional sentences
- Include 3-5 relevant hashtags
- Use emojis appropriately
- Maximum 2200 characters
- Korean language with casual, friendly tone`
    ],
    ['user', '{input}'],
  ]),

  twitter: ChatPromptTemplate.fromMessages([
    [
      'system',
      `You are a Twitter content creator. Generate concise tweets that:
- Maximum 280 characters
- Direct and impactful
- No hashtags unless essential
- Korean language with conversational tone`
    ],
    ['user', '{input}'],
  ]),

  blog: ChatPromptTemplate.fromMessages([
    [
      'system',
      `You are a blog writer. Generate long-form content that:
- Structured with headings and paragraphs
- 500-1000 characters
- Professional yet approachable tone
- Korean language with detailed explanations`
    ],
    ['user', '{input}'],
  ]),
}
```

### 📦 Dependencies

```bash
pnpm add @langchain/openai @langchain/core langchain
```

### 🔗 Blocked By

- TICKET-010 (OpenAI 설정)

---

## TICKET-014: AI 글 생성 API

**Type**: `api`
**Priority**: P0
**Estimated Effort**: 6시간

### 📋 Description

레퍼런스 검색, LangChain 프롬프트 조합, GPT-4 생성

**참조**: Architecture.md 라인 235-264

### Implementation

**src/app/api/generate/route.ts**:

```typescript
import { ChatOpenAI } from '@langchain/openai'
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/openai/embedding'
import { platformPrompts } from '@/lib/langchain/templates'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const generateSchema = z.object({
  profileId: z.string().uuid(),
  topic: z.string().min(10).max(500),
  platforms: z.array(z.enum(['instagram', 'twitter', 'blog', 'linkedin'])),
  language: z.enum(['ko', 'en']).default('ko'),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { profileId, topic, platforms, language } = generateSchema.parse(body)

    // 1. 글감 임베딩 생성
    const topicEmbedding = await generateEmbedding(topic)

    // 2. 뇌 레퍼런스 유사도 검색 (pgvector)
    const brainRefs = await prisma.$queryRaw`
      SELECT content
      FROM brain_references
      WHERE profile_id = ${profileId}
      ORDER BY embedding <=> ${topicEmbedding}::vector
      LIMIT 3
    `

    // 3. 손 레퍼런스 유사도 검색
    const handRefs = await prisma.$queryRaw`
      SELECT content
      FROM hand_references
      WHERE profile_id = ${profileId}
      ORDER BY embedding <=> ${topicEmbedding}::vector
      LIMIT 3
    `

    // 4. LangChain + GPT-4 생성
    const model = new ChatOpenAI({
      modelName: 'gpt-4',
      temperature: 0.7,
    })

    const results = []

    for (const platform of platforms) {
      const prompt = platformPrompts[platform]
      const chain = prompt.pipe(model)

      const content = await chain.invoke({
        input: `
Topic: ${topic}

Knowledge References (뇌):
${brainRefs.map((r: any) => r.content).join('\n\n')}

Style References (손):
${handRefs.map((r: any) => r.content).join('\n\n')}

Language: ${language}
        `,
      })

      // 5. DB에 저장
      await prisma.generatedPost.create({
        data: {
          userId: user.id,
          profileId,
          topic,
          platform,
          language,
          content: content.content as string,
          posted: false,
        },
      })

      results.push({
        platform,
        content: content.content,
      })
    }

    return NextResponse.json({ generatedPosts: results })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'AI 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
```

### 🔗 Blocked By

- TICKET-013 (LangChain 템플릿)
- TICKET-011 (레퍼런스 API)

---

## TICKET-015: 글쓰기 & 결과 화면 UI

**Type**: `ui`
**Priority**: P0
**Estimated Effort**: 6시간

### 📋 Description

글감 입력, 플랫폼 선택, 생성 결과 미리보기

**참조**: UX.md 라인 576-755

### 🔗 Blocked By

- TICKET-014 (AI 생성 API)

---

## 📊 Epic Summary

**Total Tickets**: 3개
**Estimated Effort**: 16시간
**Outputs**: AI 글 생성 엔진 완성, 플랫폼별 최적화
