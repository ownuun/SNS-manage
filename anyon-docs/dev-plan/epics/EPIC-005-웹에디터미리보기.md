# EPIC-005: 웹 에디터 & 미리보기

**가중치**: 15%
**설명**: 생성된 글 확인, 수정, 플랫폼별 미리보기

---

## Epic 개요

### 요구사항
- 플랫폼별 미리보기 카드 (인스타그램, 트위터, 블로그, 링크드인)
- 에디터 화면에서 글 수정
- 재생성/수정/포스팅 버튼
- 플랫폼별 스타일 적용

### 데이터 흐름
```
생성 완료 → 결과 페이지 → 플랫폼별 카드 표시
                    ↓
            수정/재생성/포스팅 선택
```

---

## 티켓 목록

---

## TICKET-020: 플랫폼별 미리보기 컴포넌트 (ResultScreen)

**타입**: UI
**우선순위**: High
**예상 공수**: 1일
**의존성**: TICKET-017 (AI 글 생성 API)

### 설명
AI가 생성한 글을 플랫폼별 카드로 미리보기하는 컴포넌트를 구현합니다.

### 기술 요구사항

#### 파일 구조
```
src/app/(dashboard)/result/
├── page.tsx                    # 결과 페이지
└── components/
    └── PlatformCard.tsx        # 플랫폼 카드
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
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);

  return (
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

      {/* 본문 (미리보기) */}
      {!isEditing && (
        <div className="bg-gray-50 rounded p-4 mb-4 max-h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-sm">{post.content}</p>
        </div>
      )}

      {/* 본문 (편집 모드) */}
      {isEditing && (
        <textarea
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          rows={8}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none mb-4"
        />
      )}

      {/* 액션 버튼 */}
      <div className="flex gap-2">
        <button
          onClick={() => alert('재생성 준비 중...')}
          className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          재생성
        </button>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          {isEditing ? '취소' : '수정'}
        </button>
        <button
          onClick={() => alert('포스팅 준비 중...')}
          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          포스팅
        </button>
      </div>
    </div>
  );
}
```

### 테스트 시나리오
1. 포스트 목록 조회 및 표시
2. 플랫폼별 그룹핑 확인
3. 카드 스타일 및 아이콘 표시
4. 수정 모드 진입/취소

### 완료 조건
- [ ] 플랫폼별 카드 UI 구현
- [ ] 포스트 데이터 로드
- [ ] 플랫폼별 그룹핑
- [ ] 반응형 레이아웃

---

## TICKET-021: 에디터 컴포넌트 (EditScreen)

**타입**: UI
**우선순위**: High
**예상 공수**: 0.5일
**의존성**: TICKET-020

### 설명
PlatformCard 내에서 글을 수정할 수 있는 에디터를 제공합니다.

### 기술 요구사항

#### 컴포넌트
```typescript
interface EditEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSave: () => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

export function EditEditor({
  content,
  onChange,
  onSave,
  onCancel,
  isSaving = false,
}: EditEditorProps) {
  return (
    <div className="space-y-2">
      <textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
      />
      <div className="flex gap-2">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {isSaving ? '저장 중...' : '저장'}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
        >
          취소
        </button>
      </div>
    </div>
  );
}
```

### 테스트 시나리오
1. Textarea에서 텍스트 편집
2. 저장 버튼 클릭 시 API 호출
3. 취소 버튼으로 편집 모드 종료

### 완료 조건
- [ ] Textarea 에디터 구현
- [ ] 저장/취소 버튼
- [ ] 로딩 상태 처리

---

## TICKET-022: 재생성 버튼 기능

**타입**: Feature
**우선순위**: High
**예상 공수**: 1일
**의존성**: TICKET-017 (AI 글 생성 API), TICKET-020

### 설명
기존 포스트를 재생성하여 새로운 글 콘텐츠로 교체하는 기능을 구현합니다.

### 기술 요구사항

#### API Endpoint
```
POST /api/regenerate
Content-Type: application/json

{
  postId: string;  // 재생성할 포스트 ID
}

Response:
{
  success: true,
  post: {
    id: string;
    content: string;
    created_at: string;
  }
}
```

#### 구현 예시
```typescript
export function useRegeneratePost() {
  const regenerate = async (postId: string) => {
    const response = await fetch('/api/regenerate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    });

    if (!response.ok) throw new Error('재생성 실패');
    return response.json();
  };

  return { regenerate };
}
```

### 로직
1. 현재 포스트의 profile_id, topic, platform, language 정보 조회
2. 동일 조건으로 새로운 글 생성
3. 기존 포스트의 content 필드 업데이트
4. UI에 새 콘텐츠 반영

### 테스트 시나리오
1. 재생성 버튼 클릭 시 로딩 상태 표시
2. 새로운 글로 업데이트 확인
3. 재생성 실패 시 에러 메시지 표시

### 완료 조건
- [ ] 재생성 API 엔드포인트 구현
- [ ] 재생성 훅 작성
- [ ] UI에서 재생성 버튼 동작
- [ ] 로딩 상태 표시
- [ ] 에러 핸들링

---

## TICKET-023: 플랫폼별 스타일 적용

**타입**: UI
**우선순위**: Medium
**예상 공수**: 0.5일
**의존성**: TICKET-020

### 설명
각 플랫폼의 특성에 맞는 미리보기 스타일을 적용합니다.

### 플랫폼별 스타일 명세

#### Instagram
```typescript
{
  maxWidth: '400px',
  aspectRatio: '4/5',
  bgColor: 'white',
  textColor: '#000',
  border: '1px solid #e5e5e5',
  fontSize: 'sm',
  maxLines: null,  // 스크롤 가능
}
```

#### Twitter
```typescript
{
  maxWidth: '550px',
  padding: '16px',
  border: '1px solid #cfd9de',
  bgColor: 'white',
  textColor: '#0f1419',
  fontSize: 'sm',
  fontFamily: 'system-ui, -apple-system, sans-serif',
}
```

#### Blog
```typescript
{
  maxWidth: '100%',
  padding: '32px',
  bgColor: 'white',
  textColor: '#333',
  fontSize: 'base',
  lineHeight: '1.8',
  fontFamily: 'serif',
}
```

#### LinkedIn
```typescript
{
  maxWidth: '552px',
  padding: '16px',
  border: '1px solid #e5e7eb',
  bgColor: 'white',
  textColor: '#000',
  fontSize: 'sm',
}
```

### 구현 예시
```typescript
const PLATFORM_STYLES = {
  instagram: {
    container: 'max-w-[400px] bg-white border border-gray-300 rounded-lg',
    content: 'text-sm p-4',
  },
  twitter: {
    container: 'max-w-[550px] bg-white border border-[#cfd9de] rounded-xl p-4',
    content: 'text-sm font-sans text-[#0f1419] leading-normal',
  },
  blog: {
    container: 'w-full bg-white p-8',
    content: 'text-base text-gray-800 leading-8 font-serif',
  },
  linkedin: {
    container: 'max-w-[552px] bg-white border border-gray-300 rounded-lg p-4',
    content: 'text-sm text-black',
  },
};
```

### 테스트 시나리오
1. 각 플랫폼별 스타일 시각적 확인
2. 반응형 레이아웃 확인
3. 텍스트 가독성 확인

### 완료 조건
- [ ] 플랫폼별 CSS 스타일 정의
- [ ] 미리보기에 스타일 적용
- [ ] 반응형 대응

---

## 전체 Epic 완료 조건

- [ ] TICKET-020: 플랫폼별 미리보기 컴포넌트 완료
- [ ] TICKET-021: 에디터 컴포넌트 완료
- [ ] TICKET-022: 재생성 버튼 기능 완료
- [ ] TICKET-023: 플랫폼별 스타일 적용 완료
- [ ] 통합 테스트: 생성 → 미리보기 → 수정 → 재생성 플로우 동작
- [ ] UI/UX 검수: 디자인 가이드 준수 확인

---

**생성일**: 2025-12-29
**버전**: 1.0
