# EPIC-004: AI 글 생성 엔진

**가중치**: 25%
**설명**: LangChain + GPT-4 통합, 플랫폼별 최적화, 다국어 생성

---

## Epic 개요

### PRD 요구사항
- 글감(주제/키워드) 입력 → AI 글 생성
- 한글/영어 다국어 지원
- 플랫폼별 최적화: 인스타그램, 트위터, 블로그, 링크드인, 브런치

### 아키텍처 플로우
1. 글감 입력
2. pgvector 유사도 검색 (뇌/손 레퍼런스)
3. LangChain 프롬프트 조합
4. GPT-4 생성
5. generated_posts 테이블에 저장

### 기술 스택
- **AI**: OpenAI GPT-4, LangChain
- **벡터 검색**: pgvector (Supabase)
- **다국어**: next-intl

---

## 데이터베이스 테이블

```sql
CREATE TABLE generated_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  profile_id UUID REFERENCES profiles(id) NOT NULL,
  topic TEXT NOT NULL,
  platform TEXT NOT NULL, -- 'instagram', 'twitter', 'blog', 'linkedin', 'brunch'
  language TEXT NOT NULL, -- 'ko', 'en'
  content TEXT NOT NULL,
  metadata JSONB, -- { hashtags, tone, reference_ids }
  posted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_generated_posts_user_id ON generated_posts(user_id);
CREATE INDEX idx_generated_posts_profile_id ON generated_posts(profile_id);
CREATE INDEX idx_generated_posts_platform ON generated_posts(platform);
```

---

## 티켓 목록

---

## TICKET-T001: LangChain 프롬프트 템플릿 설정

**타입**: Backend
**우선순위**: High
**예상 공수**: 1일
**의존성**: None

### 설명
LangChain을 활용하여 프로필의 톤/스타일과 플랫폼 특성을 조합한 프롬프트를 동적으로 생성하는 시스템을 구현합니다.

### 기술 요구사항

#### 파일 구조
```
src/lib/langchain/
├── prompt-builder.ts           # 프롬프트 빌더
├── templates.ts                # 플랫폼별 템플릿
└── types.ts                    # 타입 정의
```

#### 구현

**1. types.ts**
```typescript
export interface BrainReference {
  id: string;
  content: string;
  similarity_score: number;
}

export interface HandReference {
  id: string;
  content: string;
  platform: string;
}

export interface Profile {
  id: string;
  tone: string;        // '친근한', '전문적', '유머러스'
  writing_style: string;
}

export interface PromptContext {
  profile: Profile;
  brainReferences: BrainReference[];
  handReferences: HandReference[];
  topic: string;
  platform: 'instagram' | 'twitter' | 'blog' | 'linkedin' | 'brunch';
  language: 'ko' | 'en';
}

export interface GeneratedPrompt {
  systemMessage: string;
  userMessage: string;
  temperature: number;
  maxTokens: number;
}
```

**2. templates.ts**
```typescript
export const PLATFORM_TEMPLATES = {
  instagram: {
    ko: {
      systemRole: `당신은 인스타그램 콘텐츠 전문가입니다.
특징:
- 짧고 임팩트 있는 문장
- 이모지 활용
- 해시태그 5-10개 포함`,
      constraints: '최대 2200자',
      temperature: 0.8,
      maxTokens: 500,
    },
    en: {
      systemRole: `You are an Instagram content expert.
Features:
- Short, impactful sentences
- Use emojis
- Include 5-10 hashtags`,
      constraints: 'Max 2200 characters',
      temperature: 0.8,
      maxTokens: 500,
    },
  },
  twitter: {
    ko: {
      systemRole: `당신은 트위터/X 전문 작가입니다.
특징:
- 280자 이내 (한글 기준 약 140자)
- 간결하고 명확
- 해시태그 2-3개`,
      constraints: '280자 이내 (필수)',
      temperature: 0.7,
      maxTokens: 100,
    },
    en: {
      systemRole: `You are a Twitter/X expert writer.
Features:
- Within 280 characters (strictly)
- Concise and clear
- 2-3 hashtags`,
      constraints: 'Within 280 characters',
      temperature: 0.7,
      maxTokens: 100,
    },
  },
  blog: {
    ko: {
      systemRole: `당신은 블로그 아티클 전문 작가입니다.
특징:
- 긴 호흡의 스토리텔링
- 논리적 구조 (도입-본론-결론)
- 풍부한 예시`,
      constraints: '최소 800자, 최대 3000자',
      temperature: 0.7,
      maxTokens: 2000,
    },
    en: {
      systemRole: `You are a professional blog writer.
Features:
- Long-form storytelling
- Logical structure (intro-body-conclusion)
- Rich examples`,
      constraints: 'Min 800 chars, max 3000 chars',
      temperature: 0.7,
      maxTokens: 2000,
    },
  },
  linkedin: {
    ko: {
      systemRole: `당신은 링크드인 전문가입니다.
특징:
- 전문적이면서도 친근한 톤
- 인사이트와 경험 중심
- CTA (Call-to-Action) 포함`,
      constraints: '최대 3000자',
      temperature: 0.6,
      maxTokens: 1000,
    },
    en: {
      systemRole: `You are a LinkedIn expert.
Features:
- Professional yet approachable tone
- Focus on insights and experience
- Include CTA`,
      constraints: 'Max 3000 characters',
      temperature: 0.6,
      maxTokens: 1000,
    },
  },
  brunch: {
    ko: {
      systemRole: `당신은 브런치 에디터입니다.
특징:
- 에세이 형식의 글쓰기
- 감정적이고 개인적인 톤
- 따뜻하고 진정성 있는 표현`,
      constraints: '최소 1000자, 최대 5000자',
      temperature: 0.8,
      maxTokens: 2500,
    },
    en: {
      systemRole: `You are a Brunch editor.
Features:
- Essay-style writing
- Emotional and personal tone
- Warm and authentic expression`,
      constraints: 'Min 1000 chars, max 5000 chars',
      temperature: 0.8,
      maxTokens: 2500,
    },
  },
};
```

**3. prompt-builder.ts**
```typescript
import { PLATFORM_TEMPLATES } from './templates';
import type { PromptContext, GeneratedPrompt } from './types';

export class PromptBuilder {
  static build(context: PromptContext): GeneratedPrompt {
    const { profile, brainReferences, handReferences, topic, platform, language } = context;

    const platformTemplate = PLATFORM_TEMPLATES[platform][language];

    // 프로필 톤/스타일 포함
    const profileContext = language === 'ko'
      ? `프로필 정보:\n- 톤: ${profile.tone}\n- 스타일: ${profile.writing_style}`
      : `Profile Info:\n- Tone: ${profile.tone}\n- Style: ${profile.writing_style}`;

    // 레퍼런스 컨텍스트
    const referenceContext = language === 'ko'
      ? `\n참고 자료:\n${brainReferences.map((r, i) => `${i + 1}. 뇌: ${r.content}`).join('\n')}
${handReferences.map((r, i) => `${i + 1}. 손: ${r.content}`).join('\n')}`
      : `\nReferences:\n${brainReferences.map((r, i) => `${i + 1}. Brain: ${r.content}`).join('\n')}
${handReferences.map((r, i) => `${i + 1}. Hand: ${r.content}`).join('\n')}`;

    const systemMessage = `${platformTemplate.systemRole}

${profileContext}
${referenceContext}

제약사항: ${platformTemplate.constraints}`;

    const userMessage = language === 'ko'
      ? `다음 주제로 ${platform} 포스트를 작성해주세요:\n\n${topic}`
      : `Please write a ${platform} post on:\n\n${topic}`;

    return {
      systemMessage,
      userMessage,
      temperature: platformTemplate.temperature,
      maxTokens: platformTemplate.maxTokens,
    };
  }
}
```

### 테스트 시나리오
1. 각 플랫폼별 프롬프트 생성 확인
2. 한국어/영어 프롬프트 생성 확인
3. 프로필 톤/스타일이 프롬프트에 포함되는지 확인
4. 뇌/손 레퍼런스가 올바르게 포함되는지 확인

### 완료 조건
- [ ] 플랫폼별 템플릿 정의 (instagram, twitter, blog, linkedin, brunch)
- [ ] 한국어/영어 템플릿 완성
- [ ] PromptBuilder 클래스 구현
- [ ] 단위 테스트 작성

---

## TICKET-T002: OpenAI GPT-4 통합

**타입**: Backend
**우선순위**: High
**예상 공수**: 1일
**의존성**: TICKET-T001

### 설명
OpenAI GPT-4 API를 호출하는 서비스를 구현하고, 프롬프트를 기반으로 플랫폼별 글을 생성합니다.

### 기술 요구사항

#### 파일 구조
```
src/lib/openai/
├── client.ts           # OpenAI 클라이언트 설정
└── generator.ts        # 글 생성 서비스
```

#### 구현

**1. client.ts**
```typescript
import OpenAI from 'openai';

export const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
```

**2. generator.ts**
```typescript
import { openaiClient } from './client';
import type { GeneratedPrompt } from '@/lib/langchain/types';

export async function generateContent(prompt: GeneratedPrompt): Promise<string | null> {
  try {
    const completion = await openaiClient.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: prompt.systemMessage },
        { role: 'user', content: prompt.userMessage },
      ],
      temperature: prompt.temperature,
      max_tokens: prompt.maxTokens,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      console.error('GPT-4 응답 없음');
      return null;
    }

    return content;
  } catch (error) {
    console.error('OpenAI API 에러:', error);
    throw error;
  }
}
```

### 환경 변수
```env
OPENAI_API_KEY=sk-...
```

### 테스트 시나리오
1. 정상 요청 시 글 생성 확인
2. API 키 오류 시 예외 처리 확인
3. 토큰 초과 시 처리 확인

### 완료 조건
- [ ] OpenAI 클라이언트 설정
- [ ] generateContent 함수 구현
- [ ] 에러 핸들링 추가
- [ ] 단위 테스트 작성

---

## TICKET-T003: 플랫폼별 생성 API (POST /api/generate)

**타입**: API
**우선순위**: High
**예상 공수**: 1.5일
**의존성**: TICKET-T001, TICKET-T002, TICKET-016 (pgvector 검색)

### 설명
사용자 요청을 받아 프로필, 뇌/손 레퍼런스, 프롬프트를 조합하여 GPT-4로 글을 생성하고 DB에 저장하는 API를 구현합니다.

### API 스펙

#### Endpoint
```
POST /api/generate
```

#### Request Body
```typescript
{
  profileId: string;        // 프로필 ID
  topic: string;            // 글감 (주제/키워드)
  languages: string[];      // ['ko', 'en']
  platforms: string[];      // ['instagram', 'twitter', 'blog', 'linkedin', 'brunch']
}
```

#### Response
```typescript
{
  success: true,
  postIds: string[],
  posts: Array<{
    id: string;
    platform: string;
    language: string;
    content: string;
  }>
}
```

### 구현 상세

#### 파일 구조
```
src/app/api/generate/
├── route.ts           # API 라우트
├── validator.ts       # 요청 검증
└── service.ts         # 비즈니스 로직
```

**1. validator.ts**
```typescript
import { z } from 'zod';

export const generateRequestSchema = z.object({
  profileId: z.string().uuid(),
  topic: z.string().min(1).max(1000),
  languages: z.array(z.enum(['ko', 'en'])).min(1),
  platforms: z.array(z.enum(['instagram', 'twitter', 'blog', 'linkedin', 'brunch'])).min(1),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

export function validateRequest(body: unknown): GenerateRequest {
  return generateRequestSchema.parse(body);
}
```

**2. service.ts**
```typescript
import { createClient } from '@/lib/supabase/server';
import { PromptBuilder } from '@/lib/langchain/prompt-builder';
import { generateContent } from '@/lib/openai/generator';
import { searchReferences } from '@/lib/supabase/vector-search';
import type { PromptContext } from '@/lib/langchain/types';

interface GeneratePostParams {
  profileId: string;
  topic: string;
  language: 'ko' | 'en';
  platform: string;
  userId: string;
}

export async function generatePost(params: GeneratePostParams) {
  const { profileId, topic, language, platform, userId } = params;
  const supabase = createClient();

  try {
    // 1. 프로필 조회
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, name, tone, writing_style')
      .eq('id', profileId)
      .single();

    if (!profile) {
      throw new Error('Profile not found');
    }

    // 2. 뇌/손 레퍼런스 검색
    const references = await searchReferences(profileId, topic, platform);

    // 3. 프롬프트 생성
    const promptContext: PromptContext = {
      profile,
      brainReferences: references.brain,
      handReferences: references.hand,
      topic,
      platform: platform as any,
      language: language as any,
    };

    const prompt = PromptBuilder.build(promptContext);

    // 4. AI 글 생성
    const content = await generateContent(prompt);
    if (!content) {
      throw new Error('Failed to generate content');
    }

    // 5. DB에 저장
    const { data: savedPost } = await supabase
      .from('generated_posts')
      .insert({
        user_id: userId,
        profile_id: profileId,
        topic,
        platform,
        language,
        content,
        metadata: {
          brain_ids: references.brain.map((r) => r.id),
          hand_ids: references.hand.map((r) => r.id),
        },
      })
      .select('id, platform, language, content')
      .single();

    return savedPost;
  } catch (error) {
    console.error(`글 생성 실패 [${platform}/${language}]:`, error);
    return null;
  }
}

export async function generateMultiplePosts(
  profileId: string,
  topic: string,
  languages: string[],
  platforms: string[],
  userId: string
) {
  const tasks = [];

  for (const language of languages) {
    for (const platform of platforms) {
      tasks.push(
        generatePost({
          profileId,
          topic,
          language: language as 'ko' | 'en',
          platform,
          userId,
        })
      );
    }
  }

  const results = await Promise.all(tasks);
  return results.filter((post): post is any => post !== null);
}
```

**3. route.ts**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { validateRequest } from './validator';
import { generateMultiplePosts } from './service';

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. 요청 검증
    const body = await request.json();
    const validatedData = validateRequest(body);

    // 3. 프로필 소유권 확인
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', validatedData.profileId)
      .eq('user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // 4. 글 생성
    const posts = await generateMultiplePosts(
      validatedData.profileId,
      validatedData.topic,
      validatedData.languages,
      validatedData.platforms,
      user.id
    );

    if (posts.length === 0) {
      return NextResponse.json({ error: 'Failed to generate posts' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      postIds: posts.map((p) => p.id),
      posts,
    });
  } catch (error) {
    console.error('API /generate 에러:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### 테스트 시나리오
1. 단일 플랫폼/언어 생성 성공 확인
2. 다중 플랫폼/언어 병렬 생성 확인 (예: 한글 x 5 플랫폼)
3. 프로필 미존재 시 404 반환 확인
4. 인증 실패 시 401 반환 확인

### 완료 조건
- [ ] 요청 검증 로직
- [ ] 프로필 조회 및 권한 확인
- [ ] 뇌/손 레퍼런스 검색 연동
- [ ] 프롬프트 생성 연동
- [ ] OpenAI GPT-4 호출
- [ ] DB 저장 (generated_posts)
- [ ] 다중 플랫폼/언어 병렬 생성
- [ ] API 통합 테스트

---

## TICKET-T004: 재생성 API (POST /api/regenerate)

**타입**: API
**우선순위**: Medium
**예상 공수**: 0.5일
**의존성**: TICKET-T003

### 설명
기존 생성된 포스트를 기반으로 동일한 조건으로 새로운 글을 재생성하는 API를 구현합니다.

### API 스펙

#### Endpoint
```
POST /api/regenerate
```

#### Request Body
```typescript
{
  postId: string;  // 재생성할 포스트 ID
}
```

#### Response
```typescript
{
  success: true,
  post: {
    id: string;
    platform: string;
    language: string;
    content: string;
  }
}
```

### 구현

#### 파일 구조
```
src/app/api/regenerate/
├── route.ts       # API 라우트
└── validator.ts   # 요청 검증
```

**route.ts**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { generatePost } from '../generate/service';

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. 요청 검증
    const body = await request.json();
    const { postId } = z.object({ postId: z.string().uuid() }).parse(body);

    // 3. 기존 포스트 조회
    const { data: existingPost } = await supabase
      .from('generated_posts')
      .select('id, user_id, profile_id, topic, platform, language')
      .eq('id', postId)
      .eq('user_id', user.id)
      .single();

    if (!existingPost) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // 4. 동일 조건으로 재생성
    const newPost = await generatePost({
      profileId: existingPost.profile_id,
      topic: existingPost.topic,
      language: existingPost.language,
      platform: existingPost.platform,
      userId: user.id,
    });

    if (!newPost) {
      return NextResponse.json({ error: 'Failed to regenerate' }, { status: 500 });
    }

    // 5. 기존 포스트 content 업데이트
    const { data: updatedPost } = await supabase
      .from('generated_posts')
      .update({ content: newPost.content })
      .eq('id', postId)
      .select('id, platform, language, content')
      .single();

    return NextResponse.json({
      success: true,
      post: updatedPost,
    });
  } catch (error) {
    console.error('API /regenerate 에러:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### 테스트 시나리오
1. 정상 재생성 성공 확인
2. 다른 사용자의 포스트 재생성 시도 → 404 확인
3. 존재하지 않는 포스트 → 404 확인

### 완료 조건
- [ ] 기존 포스트 조회 및 권한 확인
- [ ] 동일 조건으로 새 글 생성
- [ ] DB 업데이트
- [ ] 에러 핸들링
- [ ] 통합 테스트

---

## TICKET-T005: generated_posts 테이블 생성

**타입**: Database
**우선순위**: High
**예상 공수**: 0.5일
**의존성**: None

### 설명
생성된 포스트를 저장하는 generated_posts 테이블을 생성하고 인덱스를 설정합니다.

### SQL 스크립트

```sql
-- 테이블 생성
CREATE TABLE IF NOT EXISTS generated_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  topic TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'twitter', 'blog', 'linkedin', 'brunch')),
  language TEXT NOT NULL CHECK (language IN ('ko', 'en')),
  content TEXT NOT NULL,
  metadata JSONB,
  posted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_generated_posts_user_id ON generated_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_posts_profile_id ON generated_posts(profile_id);
CREATE INDEX IF NOT EXISTS idx_generated_posts_platform ON generated_posts(platform);
CREATE INDEX IF NOT EXISTS idx_generated_posts_created_at ON generated_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generated_posts_user_platform ON generated_posts(user_id, platform);

-- Row-level security 설정
ALTER TABLE generated_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own generated posts"
  ON generated_posts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own generated posts"
  ON generated_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own generated posts"
  ON generated_posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own generated posts"
  ON generated_posts FOR DELETE
  USING (auth.uid() = user_id);
```

### 검증 쿼리
```sql
-- 테이블 구조 확인
\d generated_posts

-- 인덱스 확인
SELECT indexname FROM pg_indexes WHERE tablename = 'generated_posts';

-- RLS 정책 확인
SELECT * FROM pg_policies WHERE tablename = 'generated_posts';
```

### 완료 조건
- [ ] generated_posts 테이블 생성
- [ ] 모든 인덱스 생성
- [ ] RLS 정책 설정
- [ ] 테이블 구조 검증

---

## Epic 완료 조건

- [ ] TICKET-T001: LangChain 프롬프트 템플릿 설정 완료
- [ ] TICKET-T002: OpenAI GPT-4 통합 완료
- [ ] TICKET-T003: 플랫폼별 생성 API 완료
- [ ] TICKET-T004: 재생성 API 완료
- [ ] TICKET-T005: generated_posts 테이블 생성 완료
- [ ] 통합 테스트: 글감 입력 → AI 생성 → DB 저장 전체 플로우 동작
- [ ] 다국어 테스트: 한국어/영어 생성 확인
- [ ] 플랫폼별 테스트: 5개 플랫폼 모두 생성 확인

---

## 참고 자료

- [LangChain JS Documentation](https://js.langchain.com/)
- [OpenAI GPT-4 API](https://platform.openai.com/docs/models/gpt-4-turbo-and-gpt-4)
- [Supabase pgvector](https://supabase.com/docs/guides/ai/vector-columns)

---

**생성일**: 2025-12-29
**버전**: 1.0
