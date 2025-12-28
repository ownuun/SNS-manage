# EPIC-004: AI 글 생성 엔진

**가중치**: 30%
**설명**: LangChain 프롬프트, 플랫폼별 생성, 다국어, 재생성

---

## Epic 개요

### PRD 요구사항
- **4.3 글감 입력 & AI 생성**
  - 글감(주제/키워드) 입력
  - 선택한 프로필의 뇌/손 레퍼런스 기반으로 AI 글 생성

- **4.4 다국어 선택**
  - 한글/영어 각각 선택 가능 또는 둘 다 동시 생성

- **4.5 다중 플랫폼 생성**
  - 인스타그램 (해시태그 + 짧은 문장)
  - 트위터/X (280자 제한)
  - 블로그 (긴 호흡)
  - 링크드인 (전문적 톤)

- **4.7 재생성 옵션**
  - 마음에 안 들면 "다시 생성" 버튼

### 아키텍처 플로우
1. 사용자 글감 입력 + 플랫폼 선택
2. Supabase: 프로필 조회
3. pgvector: 뇌/손 레퍼런스 유사도 검색 (top 3)
4. LangChain: 프롬프트 조합 (뇌 + 손 + 플랫폼 특성)
5. OpenAI GPT-4: 플랫폼별 글 생성
6. DB: generated_posts에 저장
7. Frontend: 미리보기 표시

### 기술 스택
- **AI**: OpenAI GPT-4, LangChain
- **다국어**: next-intl
- **벡터 검색**: pgvector (Supabase)

### 데이터베이스 테이블
```sql
-- generated_posts
CREATE TABLE generated_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  profile_id UUID REFERENCES profiles(id) NOT NULL,
  topic TEXT NOT NULL,
  platform TEXT NOT NULL, -- 'instagram', 'twitter', 'blog', 'linkedin'
  language TEXT NOT NULL, -- 'ko', 'en'
  content TEXT NOT NULL,
  metadata JSONB, -- { hashtags, tone, reference_ids, etc. }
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

## TICKET-014: 글쓰기 화면 UI

**타입**: UI
**우선순위**: High
**예상 공수**: 1일
**의존성**: TICKET-004 (프로필 관리)

### 설명
사용자가 글감을 입력하고, 언어 및 플랫폼을 선택하여 AI 글 생성을 요청하는 화면을 구현합니다.

### UX 참조
- Write Screen (라인 577-661)
  - 프로필 선택
  - 글감 입력 (textarea)
  - 언어 선택 (한글/영어/둘 다)
  - 플랫폼 선택 (체크박스)
  - "생성하기" 버튼

### 기술 요구사항

#### 파일 구조
```
src/app/(dashboard)/write/
├── page.tsx              # 메인 글쓰기 페이지
├── components/
│   ├── ProfileSelector.tsx    # 프로필 선택 드롭다운
│   ├── TopicInput.tsx         # 글감 입력 영역
│   ├── LanguageSelector.tsx   # 언어 선택 (한글/영어/둘다)
│   └── PlatformSelector.tsx   # 플랫폼 선택 체크박스
```

#### 컴포넌트 상세

**1. page.tsx**
```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileSelector } from './components/ProfileSelector';
import { TopicInput } from './components/TopicInput';
import { LanguageSelector } from './components/LanguageSelector';
import { PlatformSelector } from './components/PlatformSelector';

export default function WritePage() {
  const router = useRouter();
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const [languages, setLanguages] = useState<string[]>(['ko']); // 'ko', 'en'
  const [platforms, setPlatforms] = useState<string[]>([]); // 'instagram', 'twitter', 'blog', 'linkedin'
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    // 유효성 검사
    if (!selectedProfile || !topic.trim() || platforms.length === 0) {
      alert('프로필, 글감, 플랫폼을 선택해주세요.');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: selectedProfile,
          topic: topic.trim(),
          languages,
          platforms,
        }),
      });

      if (!response.ok) throw new Error('생성 실패');

      const data = await response.json();
      // 결과 페이지로 이동 (생성된 포스트 ID 전달)
      router.push(`/result?ids=${data.postIds.join(',')}`);
    } catch (error) {
      console.error('AI 글 생성 에러:', error);
      alert('글 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">AI 글 생성</h1>

      {/* 프로필 선택 */}
      <section className="mb-6">
        <ProfileSelector
          value={selectedProfile}
          onChange={setSelectedProfile}
        />
      </section>

      {/* 글감 입력 */}
      <section className="mb-6">
        <TopicInput value={topic} onChange={setTopic} />
      </section>

      {/* 언어 선택 */}
      <section className="mb-6">
        <LanguageSelector
          selected={languages}
          onChange={setLanguages}
        />
      </section>

      {/* 플랫폼 선택 */}
      <section className="mb-8">
        <PlatformSelector
          selected={platforms}
          onChange={setPlatforms}
        />
      </section>

      {/* 생성 버튼 */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating || !selectedProfile || !topic.trim() || platforms.length === 0}
        className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? '생성 중...' : 'AI 글 생성하기'}
      </button>
    </div>
  );
}
```

**2. ProfileSelector.tsx**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Profile {
  id: string;
  name: string;
}

interface ProfileSelectorProps {
  value: string | null;
  onChange: (id: string) => void;
}

export function ProfileSelector({ value, onChange }: ProfileSelectorProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfiles() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('id, name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setProfiles(data);
        if (data.length > 0 && !value) {
          onChange(data[0].id); // 기본값: 첫 번째 프로필
        }
      }
      setLoading(false);
    }

    fetchProfiles();
  }, []);

  if (loading) return <div className="animate-pulse h-12 bg-gray-200 rounded"></div>;

  return (
    <div>
      <label className="block text-sm font-medium mb-2">프로필 선택</label>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
      >
        <option value="">프로필을 선택하세요</option>
        {profiles.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {profile.name}
          </option>
        ))}
      </select>
    </div>
  );
}
```

**3. TopicInput.tsx**
```typescript
interface TopicInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function TopicInput({ value, onChange }: TopicInputProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        글감 (주제 / 키워드)
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="예: AI 기술의 미래, 디지털 마케팅 전략, 건강한 식습관..."
        rows={4}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
      />
      <p className="text-sm text-gray-500 mt-1">
        글감을 자유롭게 입력해주세요. AI가 선택한 프로필의 스타일로 글을 작성합니다.
      </p>
    </div>
  );
}
```

**4. LanguageSelector.tsx**
```typescript
interface LanguageSelectorProps {
  selected: string[];
  onChange: (languages: string[]) => void;
}

export function LanguageSelector({ selected, onChange }: LanguageSelectorProps) {
  const toggleLanguage = (lang: string) => {
    if (selected.includes(lang)) {
      const updated = selected.filter((l) => l !== lang);
      if (updated.length > 0) onChange(updated);
    } else {
      onChange([...selected, lang]);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">언어 선택</label>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selected.includes('ko')}
            onChange={() => toggleLanguage('ko')}
            className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
          />
          <span>한국어</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selected.includes('en')}
            onChange={() => toggleLanguage('en')}
            className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
          />
          <span>English</span>
        </label>
      </div>
    </div>
  );
}
```

**5. PlatformSelector.tsx**
```typescript
interface Platform {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const PLATFORMS: Platform[] = [
  { id: 'instagram', name: '인스타그램', description: '해시태그 + 짧은 문장', icon: '📷' },
  { id: 'twitter', name: '트위터/X', description: '280자 제한', icon: '🐦' },
  { id: 'blog', name: '블로그', description: '긴 호흡의 글', icon: '📝' },
  { id: 'linkedin', name: '링크드인', description: '전문적 톤', icon: '💼' },
];

interface PlatformSelectorProps {
  selected: string[];
  onChange: (platforms: string[]) => void;
}

export function PlatformSelector({ selected, onChange }: PlatformSelectorProps) {
  const togglePlatform = (platformId: string) => {
    if (selected.includes(platformId)) {
      onChange(selected.filter((p) => p !== platformId));
    } else {
      onChange([...selected, platformId]);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">플랫폼 선택</label>
      <div className="grid grid-cols-2 gap-4">
        {PLATFORMS.map((platform) => (
          <label
            key={platform.id}
            className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition ${
              selected.includes(platform.id)
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-300 hover:border-purple-400'
            }`}
          >
            <input
              type="checkbox"
              checked={selected.includes(platform.id)}
              onChange={() => togglePlatform(platform.id)}
              className="mt-1 w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">{platform.icon}</span>
                <span className="font-semibold">{platform.name}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{platform.description}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
```

### UI 스타일
- Primary 버튼: `#8B5CF6` (보라색)
- Border radius: `8px`
- 포커스 링: `ring-purple-500`

### 테스트 시나리오
1. 프로필 미선택 시 생성 버튼 비활성화
2. 글감 미입력 시 생성 버튼 비활성화
3. 플랫폼 미선택 시 생성 버튼 비활성화
4. 언어 최소 1개 선택 필수 (체크 해제 시 이전 상태 유지)
5. 생성 중 로딩 상태 표시
6. 생성 완료 시 결과 페이지로 이동

### 완료 조건
- [ ] 프로필 선택 드롭다운 동작
- [ ] 글감 입력 textarea 동작
- [ ] 언어 선택 체크박스 (최소 1개 선택 보장)
- [ ] 플랫폼 선택 체크박스 (다중 선택 가능)
- [ ] 유효성 검사 동작
- [ ] API 호출 및 결과 페이지 이동
- [ ] 로딩 상태 UI

---

## TICKET-015: LangChain 프롬프트 시스템

**타입**: Backend
**우선순위**: High
**예상 공수**: 2일
**의존성**: None

### 설명
LangChain을 활용하여 프로필의 뇌/손 레퍼런스와 플랫폼 특성을 조합한 프롬프트를 동적으로 생성하는 시스템을 구현합니다.

### 기술 요구사항

#### 파일 구조
```
src/lib/langchain/
├── prompt-builder.ts       # 프롬프트 빌더 메인
├── templates/
│   ├── platform-templates.ts    # 플랫폼별 템플릿
│   └── base-template.ts         # 기본 템플릿
└── types.ts                # 타입 정의
```

#### 구현 상세

**1. types.ts**
```typescript
export interface BrainReference {
  id: string;
  content: string;
  type: 'article' | 'tweet' | 'post';
  similarity_score: number;
}

export interface HandReference {
  id: string;
  content: string;
  platform: string;
  similarity_score: number;
}

export interface Profile {
  id: string;
  name: string;
  tone: string; // '친근한', '전문적', '유머러스'
  writing_style: string;
}

export interface PromptContext {
  profile: Profile;
  brainReferences: BrainReference[];
  handReferences: HandReference[];
  topic: string;
  platform: 'instagram' | 'twitter' | 'blog' | 'linkedin';
  language: 'ko' | 'en';
}

export interface GeneratedPrompt {
  systemMessage: string;
  userMessage: string;
  temperature: number;
  maxTokens: number;
}
```

**2. platform-templates.ts**
```typescript
export const PLATFORM_TEMPLATES = {
  instagram: {
    ko: {
      systemRole: `당신은 인스타그램에 최적화된 콘텐츠 작가입니다.
특징:
- 짧고 임팩트 있는 문장
- 이모지 활용
- 해시태그 5-10개 포함
- 시각적 요소를 염두에 둔 구성`,
      constraints: '최대 2200자, 해시태그 포함',
      format: '본문 + 해시태그 (줄바꿈으로 구분)',
    },
    en: {
      systemRole: `You are a content writer optimized for Instagram.
Features:
- Short, impactful sentences
- Use emojis
- Include 5-10 hashtags
- Visually-oriented structure`,
      constraints: 'Max 2200 characters, including hashtags',
      format: 'Main text + Hashtags (separated by line breaks)',
    },
  },
  twitter: {
    ko: {
      systemRole: `당신은 트위터/X에 최적화된 콘텐츠 작가입니다.
특징:
- 280자 이내 (한글 기준 약 140자)
- 간결하고 명확한 메시지
- 해시태그 2-3개
- 대화형 톤`,
      constraints: '280자 이내 (엄격히 준수)',
      format: '단일 트윗 형식',
    },
    en: {
      systemRole: `You are a content writer optimized for Twitter/X.
Features:
- Within 280 characters (strictly)
- Concise and clear message
- 2-3 hashtags
- Conversational tone`,
      constraints: 'Within 280 characters (strictly enforced)',
      format: 'Single tweet format',
    },
  },
  blog: {
    ko: {
      systemRole: `당신은 블로그 아티클 전문 작가입니다.
특징:
- 긴 호흡의 스토리텔링
- 논리적 구조 (도입-본론-결론)
- 풍부한 예시와 설명
- 독자 친화적 톤`,
      constraints: '최소 800자, 최대 3000자',
      format: '제목 + 본문 (단락 구분)',
    },
    en: {
      systemRole: `You are a professional blog article writer.
Features:
- Long-form storytelling
- Logical structure (intro-body-conclusion)
- Rich examples and explanations
- Reader-friendly tone`,
      constraints: 'Min 800 chars, max 3000 chars',
      format: 'Title + Body (with paragraphs)',
    },
  },
  linkedin: {
    ko: {
      systemRole: `당신은 링크드인 전문 콘텐츠 작가입니다.
특징:
- 전문적이면서도 친근한 톤
- 인사이트와 경험 중심
- 업계 트렌드 연결
- CTA (Call-to-Action) 포함`,
      constraints: '최대 3000자',
      format: '본문 + 선택적 해시태그',
    },
    en: {
      systemRole: `You are a professional LinkedIn content writer.
Features:
- Professional yet approachable tone
- Focus on insights and experience
- Connect to industry trends
- Include CTA (Call-to-Action)`,
      constraints: 'Max 3000 characters',
      format: 'Body + Optional hashtags',
    },
  },
};
```

**3. base-template.ts**
```typescript
export function createBaseSystemMessage(
  profileTone: string,
  writingStyle: string,
  language: 'ko' | 'en'
): string {
  if (language === 'ko') {
    return `당신은 다음과 같은 특징을 가진 크리에이터입니다:
- 톤: ${profileTone}
- 글쓰기 스타일: ${writingStyle}

이 특징을 일관되게 유지하면서 글을 작성해주세요.`;
  } else {
    return `You are a creator with the following characteristics:
- Tone: ${profileTone}
- Writing Style: ${writingStyle}

Please maintain these characteristics consistently in your writing.`;
  }
}

export function createReferenceContext(
  brainRefs: Array<{ content: string }>,
  handRefs: Array<{ content: string }>,
  language: 'ko' | 'en'
): string {
  if (language === 'ko') {
    return `
참고할 지식 (뇌 레퍼런스):
${brainRefs.map((ref, i) => `${i + 1}. ${ref.content}`).join('\n')}

참고할 글쓰기 스타일 (손 레퍼런스):
${handRefs.map((ref, i) => `${i + 1}. ${ref.content}`).join('\n')}
`;
  } else {
    return `
Reference Knowledge (Brain References):
${brainRefs.map((ref, i) => `${i + 1}. ${ref.content}`).join('\n')}

Reference Writing Style (Hand References):
${handRefs.map((ref, i) => `${i + 1}. ${ref.content}`).join('\n')}
`;
  }
}
```

**4. prompt-builder.ts**
```typescript
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { PLATFORM_TEMPLATES } from './templates/platform-templates';
import { createBaseSystemMessage, createReferenceContext } from './templates/base-template';
import type { PromptContext, GeneratedPrompt } from './types';

export class PromptBuilder {
  /**
   * 프롬프트 컨텍스트를 기반으로 완성된 프롬프트 생성
   */
  static build(context: PromptContext): GeneratedPrompt {
    const { profile, brainReferences, handReferences, topic, platform, language } = context;

    // 플랫폼별 템플릿 가져오기
    const platformTemplate = PLATFORM_TEMPLATES[platform][language];

    // 시스템 메시지 조합
    const systemMessage = `
${createBaseSystemMessage(profile.tone, profile.writing_style, language)}

${platformTemplate.systemRole}

제약사항: ${platformTemplate.constraints}
출력 형식: ${platformTemplate.format}

${createReferenceContext(brainReferences, handReferences, language)}
`.trim();

    // 사용자 메시지
    const userMessage = language === 'ko'
      ? `다음 주제로 ${platform} 포스트를 작성해주세요:\n\n${topic}`
      : `Please write a ${platform} post on the following topic:\n\n${topic}`;

    // 플랫폼별 파라미터
    const params = this.getPlatformParams(platform);

    return {
      systemMessage,
      userMessage,
      temperature: params.temperature,
      maxTokens: params.maxTokens,
    };
  }

  /**
   * 플랫폼별 생성 파라미터
   */
  private static getPlatformParams(platform: string): { temperature: number; maxTokens: number } {
    const params = {
      instagram: { temperature: 0.8, maxTokens: 500 },
      twitter: { temperature: 0.7, maxTokens: 100 },
      blog: { temperature: 0.7, maxTokens: 2000 },
      linkedin: { temperature: 0.6, maxTokens: 1000 },
    };

    return params[platform as keyof typeof params] || { temperature: 0.7, maxTokens: 500 };
  }

  /**
   * LangChain ChatPromptTemplate 생성 (선택적)
   */
  static createChatPromptTemplate(context: PromptContext): ChatPromptTemplate {
    const { systemMessage, userMessage } = this.build(context);

    return ChatPromptTemplate.fromMessages([
      ['system', systemMessage],
      ['user', userMessage],
    ]);
  }
}
```

### 테스트 시나리오
1. 각 플랫폼(instagram, twitter, blog, linkedin)에 대한 프롬프트 생성
2. 한국어/영어 각각 프롬프트 생성
3. 뇌/손 레퍼런스가 프롬프트에 올바르게 포함되는지 확인
4. 플랫폼별 제약사항이 시스템 메시지에 포함되는지 확인
5. 프로필 톤과 스타일이 반영되는지 확인

### 완료 조건
- [ ] 플랫폼별 템플릿 정의 (instagram, twitter, blog, linkedin)
- [ ] 한국어/영어 각각 템플릿 작성
- [ ] 뇌/손 레퍼런스 컨텍스트 생성
- [ ] 프로필 톤/스타일 반영
- [ ] 플랫폼별 파라미터 설정 (temperature, maxTokens)
- [ ] 단위 테스트 작성

---

## TICKET-016: pgvector 유사도 검색

**타입**: Backend
**우선순위**: High
**예상 공수**: 2일
**의존성**: TICKET-008 (뇌 레퍼런스), TICKET-011 (손 레퍼런스)

### 설명
사용자가 입력한 글감(주제)과 유사한 뇌/손 레퍼런스를 pgvector를 활용하여 검색합니다. Top 3 결과를 반환하여 AI 프롬프트에 활용합니다.

### 기술 요구사항

#### 파일 구조
```
src/lib/supabase/
├── vector-search.ts        # pgvector 검색 메인
├── embeddings.ts           # 임베딩 생성 유틸
└── types.ts                # 타입 정의
```

#### 구현 상세

**1. embeddings.ts**
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * 텍스트를 임베딩 벡터로 변환
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small', // 또는 'text-embedding-ada-002'
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('임베딩 생성 실패:', error);
    throw new Error('Failed to generate embedding');
  }
}

/**
 * 여러 텍스트를 배치로 임베딩
 */
export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts,
    });

    return response.data.map((item) => item.embedding);
  } catch (error) {
    console.error('배치 임베딩 생성 실패:', error);
    throw new Error('Failed to generate embeddings in batch');
  }
}
```

**2. types.ts**
```typescript
export interface VectorSearchResult {
  id: string;
  content: string;
  metadata: Record<string, any>;
  similarity_score: number;
}

export interface BrainReferenceResult extends VectorSearchResult {
  type: 'article' | 'tweet' | 'post';
  url?: string;
}

export interface HandReferenceResult extends VectorSearchResult {
  platform: string;
  created_at: string;
}
```

**3. vector-search.ts**
```typescript
import { createClient } from '@supabase/supabase-js';
import { generateEmbedding } from './embeddings';
import type { BrainReferenceResult, HandReferenceResult } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // 서버 사이드 전용
);

/**
 * 뇌 레퍼런스 유사도 검색
 */
export async function searchBrainReferences(
  profileId: string,
  topic: string,
  limit: number = 3
): Promise<BrainReferenceResult[]> {
  try {
    // 1. 주제를 임베딩으로 변환
    const queryEmbedding = await generateEmbedding(topic);

    // 2. pgvector 유사도 검색
    const { data, error } = await supabase.rpc('search_brain_references', {
      query_embedding: queryEmbedding,
      profile_id_filter: profileId,
      match_count: limit,
    });

    if (error) {
      console.error('뇌 레퍼런스 검색 실패:', error);
      return [];
    }

    return data.map((item: any) => ({
      id: item.id,
      content: item.content,
      metadata: item.metadata || {},
      similarity_score: item.similarity,
      type: item.type,
      url: item.url,
    }));
  } catch (error) {
    console.error('searchBrainReferences 에러:', error);
    return [];
  }
}

/**
 * 손 레퍼런스 유사도 검색
 */
export async function searchHandReferences(
  profileId: string,
  platform: string,
  limit: number = 3
): Promise<HandReferenceResult[]> {
  try {
    // 손 레퍼런스는 플랫폼 필터링만 (임베딩 검색 없이 최신순)
    // 또는 플랫폼별 스타일 유사도 검색 (옵션)
    const { data, error } = await supabase
      .from('hand_references')
      .select('id, content, platform, metadata, created_at')
      .eq('profile_id', profileId)
      .eq('platform', platform)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('손 레퍼런스 검색 실패:', error);
      return [];
    }

    return data.map((item) => ({
      id: item.id,
      content: item.content,
      metadata: item.metadata || {},
      similarity_score: 1.0, // 플랫폼 매칭이므로 최대값
      platform: item.platform,
      created_at: item.created_at,
    }));
  } catch (error) {
    console.error('searchHandReferences 에러:', error);
    return [];
  }
}

/**
 * 뇌 + 손 레퍼런스 통합 검색
 */
export async function searchReferences(
  profileId: string,
  topic: string,
  platform: string
): Promise<{
  brain: BrainReferenceResult[];
  hand: HandReferenceResult[];
}> {
  const [brain, hand] = await Promise.all([
    searchBrainReferences(profileId, topic, 3),
    searchHandReferences(profileId, platform, 3),
  ]);

  return { brain, hand };
}
```

#### Supabase RPC 함수 (SQL)

```sql
-- 뇌 레퍼런스 유사도 검색 함수
CREATE OR REPLACE FUNCTION search_brain_references(
  query_embedding vector(1536),
  profile_id_filter uuid,
  match_count int
)
RETURNS TABLE (
  id uuid,
  content text,
  type text,
  url text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    br.id,
    br.content,
    br.type,
    br.url,
    br.metadata,
    1 - (br.embedding <=> query_embedding) AS similarity
  FROM brain_references br
  WHERE br.profile_id = profile_id_filter
  ORDER BY br.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

### 성능 최적화
1. **인덱스 생성**
```sql
-- pgvector 인덱스 (IVFFlat 또는 HNSW)
CREATE INDEX idx_brain_references_embedding
ON brain_references
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- 프로필 필터링 인덱스
CREATE INDEX idx_brain_references_profile_id
ON brain_references(profile_id);

CREATE INDEX idx_hand_references_profile_platform
ON hand_references(profile_id, platform);
```

2. **임베딩 캐싱** (선택적)
- 동일한 주제에 대한 반복 검색 시 임베딩 재사용

### 테스트 시나리오
1. 특정 프로필의 뇌 레퍼런스 검색 (유사도 순)
2. 특정 프로필의 손 레퍼런스 검색 (플랫폼 필터)
3. 통합 검색 (뇌 + 손)
4. 검색 결과가 없을 때 빈 배열 반환
5. 임베딩 생성 실패 시 에러 핸들링

### 완료 조건
- [ ] 임베딩 생성 함수 구현
- [ ] 뇌 레퍼런스 유사도 검색 구현
- [ ] 손 레퍼런스 플랫폼 필터 검색 구현
- [ ] 통합 검색 함수 구현
- [ ] Supabase RPC 함수 생성
- [ ] pgvector 인덱스 생성
- [ ] 에러 핸들링 및 로깅
- [ ] 단위 테스트 작성

---

## TICKET-017: AI 글 생성 API (플랫폼별)

**타입**: API
**우선순위**: High
**예상 공수**: 2일
**의존성**: TICKET-015, TICKET-016

### 설명
사용자 요청을 받아 프로필, 뇌/손 레퍼런스, 플랫폼 정보를 조합하여 OpenAI GPT-4로 플랫폼별 글을 생성하고 DB에 저장하는 API를 구현합니다.

### API 스펙

#### Endpoint
```
POST /api/generate
```

#### Request Body
```typescript
{
  profileId: string;        // 프로필 ID
  topic: string;            // 글감
  languages: string[];      // ['ko', 'en']
  platforms: string[];      // ['instagram', 'twitter', 'blog', 'linkedin']
}
```

#### Response
```typescript
{
  success: true,
  postIds: string[],        // 생성된 포스트 ID 배열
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
├── route.ts                # API 라우트 핸들러
├── generator.ts            # 글 생성 로직
└── validator.ts            # 요청 검증
```

**1. validator.ts**
```typescript
import { z } from 'zod';

export const generateRequestSchema = z.object({
  profileId: z.string().uuid(),
  topic: z.string().min(1).max(1000),
  languages: z.array(z.enum(['ko', 'en'])).min(1),
  platforms: z.array(z.enum(['instagram', 'twitter', 'blog', 'linkedin'])).min(1),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

export function validateRequest(body: unknown): GenerateRequest {
  return generateRequestSchema.parse(body);
}
```

**2. generator.ts**
```typescript
import OpenAI from 'openai';
import { PromptBuilder } from '@/lib/langchain/prompt-builder';
import { searchReferences } from '@/lib/supabase/vector-search';
import { createClient } from '@/lib/supabase/client';
import type { PromptContext } from '@/lib/langchain/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GenerateParams {
  profileId: string;
  topic: string;
  language: 'ko' | 'en';
  platform: 'instagram' | 'twitter' | 'blog' | 'linkedin';
  userId: string;
}

interface GeneratedPost {
  id: string;
  platform: string;
  language: string;
  content: string;
}

/**
 * 단일 플랫폼/언어 조합에 대한 글 생성
 */
export async function generatePost(params: GenerateParams): Promise<GeneratedPost | null> {
  const { profileId, topic, language, platform, userId } = params;
  const supabase = createClient();

  try {
    // 1. 프로필 조회
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, name, tone, writing_style')
      .eq('id', profileId)
      .single();

    if (profileError || !profile) {
      console.error('프로필 조회 실패:', profileError);
      return null;
    }

    // 2. 뇌/손 레퍼런스 검색
    const references = await searchReferences(profileId, topic, platform);

    // 3. 프롬프트 생성
    const promptContext: PromptContext = {
      profile,
      brainReferences: references.brain,
      handReferences: references.hand,
      topic,
      platform,
      language,
    };

    const prompt = PromptBuilder.build(promptContext);

    // 4. OpenAI GPT-4 호출
    const completion = await openai.chat.completions.create({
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

    // 5. DB에 저장
    const { data: savedPost, error: saveError } = await supabase
      .from('generated_posts')
      .insert({
        user_id: userId,
        profile_id: profileId,
        topic,
        platform,
        language,
        content,
        metadata: {
          brain_reference_ids: references.brain.map((r) => r.id),
          hand_reference_ids: references.hand.map((r) => r.id),
          prompt_version: '1.0',
        },
        posted: false,
      })
      .select('id, platform, language, content')
      .single();

    if (saveError || !savedPost) {
      console.error('포스트 저장 실패:', saveError);
      return null;
    }

    return savedPost;
  } catch (error) {
    console.error(`글 생성 실패 [${platform}/${language}]:`, error);
    return null;
  }
}

/**
 * 여러 플랫폼/언어 조합에 대한 일괄 생성
 */
export async function generateMultiplePosts(
  profileId: string,
  topic: string,
  languages: string[],
  platforms: string[],
  userId: string
): Promise<GeneratedPost[]> {
  const tasks: Promise<GeneratedPost | null>[] = [];

  // 언어 x 플랫폼 조합 생성
  for (const language of languages) {
    for (const platform of platforms) {
      tasks.push(
        generatePost({
          profileId,
          topic,
          language: language as 'ko' | 'en',
          platform: platform as any,
          userId,
        })
      );
    }
  }

  // 병렬 실행
  const results = await Promise.all(tasks);

  // null 필터링
  return results.filter((post): post is GeneratedPost => post !== null);
}
```

**3. route.ts**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { validateRequest } from './validator';
import { generateMultiplePosts } from './generator';

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. 요청 본문 검증
    const body = await request.json();
    const validatedData = validateRequest(body);

    // 3. 프로필 소유권 확인
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', validatedData.profileId)
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found or access denied' },
        { status: 404 }
      );
    }

    // 4. AI 글 생성
    const posts = await generateMultiplePosts(
      validatedData.profileId,
      validatedData.topic,
      validatedData.languages,
      validatedData.platforms,
      user.id
    );

    if (posts.length === 0) {
      return NextResponse.json(
        { error: 'Failed to generate any posts' },
        { status: 500 }
      );
    }

    // 5. 응답
    return NextResponse.json({
      success: true,
      postIds: posts.map((p) => p.id),
      posts,
    });
  } catch (error) {
    console.error('API /generate 에러:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### 환경 변수
```env
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 에러 핸들링
1. 인증 실패 → 401
2. 프로필 미존재/권한 없음 → 404
3. 요청 검증 실패 → 400
4. OpenAI API 실패 → 500
5. DB 저장 실패 → 500

### 테스트 시나리오
1. 단일 플랫폼/언어 생성 성공
2. 다중 플랫폼/언어 생성 성공 (예: 한글 x 4개 플랫폼)
3. 프로필 미존재 시 404 반환
4. 인증되지 않은 요청 시 401 반환
5. OpenAI API 실패 시 500 반환

### 완료 조건
- [ ] 요청 검증 로직 구현
- [ ] 프로필 조회 및 권한 확인
- [ ] 뇌/손 레퍼런스 검색 연동
- [ ] 프롬프트 생성 연동
- [ ] OpenAI GPT-4 호출
- [ ] DB 저장 (generated_posts)
- [ ] 다중 플랫폼/언어 병렬 생성
- [ ] 에러 핸들링 및 로깅
- [ ] API 통합 테스트

---

## TICKET-018: 결과 미리보기 및 재생성 UI

**타입**: UI
**우선순위**: High
**예상 공수**: 1.5일
**의존성**: TICKET-017

### 설명
AI가 생성한 글을 플랫폼별 카드로 미리보기하고, 각 카드에서 재생성/수정/포스팅 액션을 제공하는 화면을 구현합니다.

### UX 참조
- Result Screen (라인 664-755)
  - 플랫폼별 카드 (인스타/트위터/블로그)
  - 각 카드마다 "재생성" / "수정" / "포스팅" 버튼

### 기술 요구사항

#### 파일 구조
```
src/app/(dashboard)/result/
├── page.tsx                    # 결과 페이지 메인
├── components/
│   ├── PlatformCard.tsx        # 플랫폼별 카드
│   ├── RegenerateButton.tsx    # 재생성 버튼
│   ├── EditModal.tsx           # 수정 모달
│   └── PostButton.tsx          # 포스팅 버튼
└── hooks/
    └── useRegeneratePost.ts    # 재생성 훅
```

#### 구현 상세

**1. page.tsx**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PlatformCard } from './components/PlatformCard';

interface GeneratedPost {
  id: string;
  platform: string;
  language: string;
  content: string;
  created_at: string;
}

export default function ResultPage() {
  const searchParams = useSearchParams();
  const postIds = searchParams.get('ids')?.split(',') || [];

  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      if (postIds.length === 0) {
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase
        .from('generated_posts')
        .select('id, platform, language, content, created_at')
        .in('id', postIds);

      if (!error && data) {
        setPosts(data);
      }
      setLoading(false);
    }

    fetchPosts();
  }, [postIds.join(',')]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-6 text-center">
        <p className="text-gray-500">생성된 포스트가 없습니다.</p>
      </div>
    );
  }

  // 플랫폼별 그룹핑
  const groupedPosts = posts.reduce((acc, post) => {
    if (!acc[post.platform]) acc[post.platform] = [];
    acc[post.platform].push(post);
    return acc;
  }, {} as Record<string, GeneratedPost[]>);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">생성된 글</h1>

      <div className="space-y-6">
        {Object.entries(groupedPosts).map(([platform, platformPosts]) => (
          <div key={platform}>
            <h2 className="text-xl font-semibold mb-4 capitalize">
              {platform}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {platformPosts.map((post) => (
                <PlatformCard
                  key={post.id}
                  post={post}
                  onUpdate={(updatedPost) => {
                    setPosts((prev) =>
                      prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
                    );
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

**2. PlatformCard.tsx**
```typescript
'use client';

import { useState } from 'react';
import { RegenerateButton } from './RegenerateButton';
import { EditModal } from './EditModal';
import { PostButton } from './PostButton';

interface Post {
  id: string;
  platform: string;
  language: string;
  content: string;
  created_at: string;
}

interface PlatformCardProps {
  post: Post;
  onUpdate: (updatedPost: Post) => void;
}

const PLATFORM_ICONS: Record<string, string> = {
  instagram: '📷',
  twitter: '🐦',
  blog: '📝',
  linkedin: '💼',
};

const LANGUAGE_LABELS: Record<string, string> = {
  ko: '한국어',
  en: 'English',
};

export function PlatformCard({ post, onUpdate }: PlatformCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  return (
    <>
      <div className="border border-gray-300 rounded-lg p-6 bg-white shadow-sm">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{PLATFORM_ICONS[post.platform]}</span>
            <span className="font-semibold capitalize">{post.platform}</span>
            <span className="text-sm text-gray-500 ml-2">
              {LANGUAGE_LABELS[post.language]}
            </span>
          </div>
        </div>

        {/* 본문 */}
        <div className="bg-gray-50 rounded p-4 mb-4 max-h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-sm">{post.content}</p>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          <RegenerateButton postId={post.id} onRegenerate={onUpdate} />
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            수정
          </button>
          <PostButton post={post} />
        </div>
      </div>

      {/* 수정 모달 */}
      <EditModal
        isOpen={isEditModalOpen}
        post={post}
        onClose={() => setIsEditModalOpen(false)}
        onSave={onUpdate}
      />
    </>
  );
}
```

**3. RegenerateButton.tsx**
```typescript
'use client';

import { useState } from 'react';
import { useRegeneratePost } from '../hooks/useRegeneratePost';

interface RegenerateButtonProps {
  postId: string;
  onRegenerate: (updatedPost: any) => void;
}

export function RegenerateButton({ postId, onRegenerate }: RegenerateButtonProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { regenerate } = useRegeneratePost();

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const updatedPost = await regenerate(postId);
      if (updatedPost) {
        onRegenerate(updatedPost);
      } else {
        alert('재생성 실패');
      }
    } catch (error) {
      console.error('재생성 에러:', error);
      alert('재생성 중 오류 발생');
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <button
      onClick={handleRegenerate}
      disabled={isRegenerating}
      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isRegenerating ? '재생성 중...' : '재생성'}
    </button>
  );
}
```

**4. EditModal.tsx**
```typescript
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface EditModalProps {
  isOpen: boolean;
  post: { id: string; content: string };
  onClose: () => void;
  onSave: (updatedPost: any) => void;
}

export function EditModal({ isOpen, post, onClose, onSave }: EditModalProps) {
  const [content, setContent] = useState(post.content);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setContent(post.content);
  }, [post.content]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('generated_posts')
        .update({ content })
        .eq('id', post.id)
        .select()
        .single();

      if (error) throw error;

      onSave(data);
      onClose();
    } catch (error) {
      console.error('저장 실패:', error);
      alert('저장 중 오류 발생');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <h2 className="text-2xl font-bold mb-4">글 수정</h2>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
        />
        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {isSaving ? '저장 중...' : '저장'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
```

**5. PostButton.tsx**
```typescript
'use client';

interface PostButtonProps {
  post: { id: string; platform: string };
}

export function PostButton({ post }: PostButtonProps) {
  const handlePost = () => {
    // TODO: 실제 포스팅 로직 (EPIC-005에서 구현)
    alert(`${post.platform}에 포스팅 예정 (준비 중)`);
  };

  return (
    <button
      onClick={handlePost}
      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
    >
      포스팅
    </button>
  );
}
```

**6. useRegeneratePost.ts**
```typescript
export function useRegeneratePost() {
  const regenerate = async (postId: string) => {
    try {
      const response = await fetch('/api/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });

      if (!response.ok) throw new Error('재생성 실패');

      const data = await response.json();
      return data.post;
    } catch (error) {
      console.error('useRegeneratePost 에러:', error);
      return null;
    }
  };

  return { regenerate };
}
```

### UI 스타일
- 카드: `border`, `border-radius: 8px`, `shadow-sm`
- 재생성 버튼: `bg-purple-600`
- 수정 버튼: `border-gray-300`
- 포스팅 버튼: `bg-green-600`

### 테스트 시나리오
1. 생성된 포스트 목록 표시
2. 플랫폼별 그룹핑 표시
3. 재생성 버튼 클릭 시 새 글로 업데이트
4. 수정 모달에서 내용 수정 후 저장
5. 포스팅 버튼 클릭 (향후 구현 예정)

### 완료 조건
- [ ] 포스트 목록 조회 및 표시
- [ ] 플랫폼별 카드 UI
- [ ] 재생성 기능 연동
- [ ] 수정 모달 구현
- [ ] 포스팅 버튼 (준비 중 상태)
- [ ] 로딩 상태 표시
- [ ] 반응형 레이아웃

---

## TICKET-019: 재생성 API

**타입**: API
**우선순위**: Medium
**예상 공수**: 1일
**의존성**: TICKET-017

### 설명
기존 생성된 포스트를 기반으로 동일한 조건(프로필, 주제, 플랫폼, 언어)으로 새로운 글을 재생성하는 API를 구현합니다.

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
    created_at: string;
  }
}
```

### 구현 상세

#### 파일 구조
```
src/app/api/regenerate/
├── route.ts                # API 라우트 핸들러
└── validator.ts            # 요청 검증
```

**1. validator.ts**
```typescript
import { z } from 'zod';

export const regenerateRequestSchema = z.object({
  postId: z.string().uuid(),
});

export type RegenerateRequest = z.infer<typeof regenerateRequestSchema>;

export function validateRequest(body: unknown): RegenerateRequest {
  return regenerateRequestSchema.parse(body);
}
```

**2. route.ts**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { validateRequest } from './validator';
import { generatePost } from '../generate/generator';

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. 요청 본문 검증
    const body = await request.json();
    const { postId } = validateRequest(body);

    // 3. 기존 포스트 조회
    const { data: existingPost, error: fetchError } = await supabase
      .from('generated_posts')
      .select('id, user_id, profile_id, topic, platform, language')
      .eq('id', postId)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !existingPost) {
      return NextResponse.json(
        { error: 'Post not found or access denied' },
        { status: 404 }
      );
    }

    // 4. 동일 조건으로 새 글 생성
    const newPost = await generatePost({
      profileId: existingPost.profile_id,
      topic: existingPost.topic,
      language: existingPost.language as 'ko' | 'en',
      platform: existingPost.platform as any,
      userId: user.id,
    });

    if (!newPost) {
      return NextResponse.json(
        { error: 'Failed to regenerate post' },
        { status: 500 }
      );
    }

    // 5. 기존 포스트 업데이트 (선택사항: 기존 포스트를 새 내용으로 교체)
    const { data: updatedPost, error: updateError } = await supabase
      .from('generated_posts')
      .update({ content: newPost.content })
      .eq('id', postId)
      .select('id, platform, language, content, created_at')
      .single();

    if (updateError || !updatedPost) {
      return NextResponse.json(
        { error: 'Failed to update post' },
        { status: 500 }
      );
    }

    // 6. 응답
    return NextResponse.json({
      success: true,
      post: updatedPost,
    });
  } catch (error) {
    console.error('API /regenerate 에러:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### 로직 플로우
1. 사용자 인증
2. 기존 포스트 조회 (profile_id, topic, platform, language 추출)
3. 동일 조건으로 새 글 생성 (generatePost 재사용)
4. 기존 포스트의 content 필드를 새 content로 업데이트
5. 업데이트된 포스트 반환

### 대안: 새 레코드 생성
기존 포스트를 업데이트하는 대신 새 레코드를 생성하고 이전 버전을 보관할 수도 있습니다.

```typescript
// 새 레코드 생성 (버전 관리)
const { data: newPostRecord, error: insertError } = await supabase
  .from('generated_posts')
  .insert({
    user_id: user.id,
    profile_id: existingPost.profile_id,
    topic: existingPost.topic,
    platform: existingPost.platform,
    language: existingPost.language,
    content: newPost.content,
    metadata: {
      ...newPost.metadata,
      regenerated_from: postId,
      version: 2,
    },
  })
  .select('id, platform, language, content, created_at')
  .single();
```

### 에러 핸들링
1. 인증 실패 → 401
2. 포스트 미존재/권한 없음 → 404
3. 요청 검증 실패 → 400
4. 재생성 실패 → 500

### 테스트 시나리오
1. 정상 재생성 성공
2. 다른 사용자의 포스트 재생성 시도 → 404
3. 존재하지 않는 포스트 ID → 404
4. OpenAI API 실패 시 500

### 완료 조건
- [ ] 요청 검증 로직
- [ ] 기존 포스트 조회 및 권한 확인
- [ ] 동일 조건으로 새 글 생성
- [ ] 포스트 업데이트 또는 새 레코드 생성
- [ ] 에러 핸들링 및 로깅
- [ ] API 통합 테스트

---

## 전체 Epic 완료 조건

- [ ] TICKET-014: 글쓰기 화면 UI 완료
- [ ] TICKET-015: LangChain 프롬프트 시스템 완료
- [ ] TICKET-016: pgvector 유사도 검색 완료
- [ ] TICKET-017: AI 글 생성 API 완료
- [ ] TICKET-018: 결과 미리보기 및 재생성 UI 완료
- [ ] TICKET-019: 재생성 API 완료
- [ ] 통합 테스트: 글감 입력 → AI 생성 → 미리보기 → 재생성 전체 플로우 동작
- [ ] 성능 테스트: 다중 플랫폼 생성 속도 확인
- [ ] 다국어 테스트: 한국어/영어 각각 정상 생성 확인

---

## 참고 자료

### LangChain 문서
- [LangChain Prompt Templates](https://js.langchain.com/docs/modules/model_io/prompts/prompt_templates/)
- [LangChain Chat Models](https://js.langchain.com/docs/modules/model_io/models/chat/)

### OpenAI API
- [GPT-4 Turbo](https://platform.openai.com/docs/models/gpt-4-turbo-and-gpt-4)
- [Embeddings](https://platform.openai.com/docs/guides/embeddings)

### Supabase pgvector
- [pgvector Guide](https://supabase.com/docs/guides/ai/vector-columns)
- [Similarity Search](https://supabase.com/docs/guides/ai/examples/semantic-search)

---

**생성일**: 2025-12-29
**버전**: 1.0
