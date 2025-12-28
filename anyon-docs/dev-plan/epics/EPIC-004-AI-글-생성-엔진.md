# EPIC-004: AI 글 생성 엔진 (25% 비중)

> 글감 입력, AI 생성, 다국어 선택, 다중 플랫폼 생성, 재생성 옵션

---

## TICKET-013: LangChain 프롬프트 템플릿 구현

**타입**: `ai`

**우선순위**: P0

**목표**: 뇌/손 레퍼런스 기반 플랫폼별 프롬프트 템플릿 생성

**프롬프트 구조**:
```
당신은 [플랫폼]용 글을 작성하는 AI입니다.

[뇌 레퍼런스 - 지식/내용]
{brain_references_top3}

[손 레퍼런스 - 말투/스타일]
{hand_references_top3}

[플랫폼 특성]
- 플랫폼: {platform}
- 글자 수 제한: {char_limit}
- 해시태그 사용: {hashtag_support}

[글감]
{user_topic}

위 레퍼런스의 지식과 말투를 참고하여, {platform}에 맞는 글을 작성하세요.
```

---

## TICKET-014: AI 글 생성 API

**타입**: `api`

**우선순위**: P0

**API 명세**:
- POST /api/generate
- Request: { profile_id, topic, platforms: ['instagram', 'twitter'], language: 'ko' }
- Response: 플랫폼별 생성된 글 배열

**비즈니스 로직**:
1. profile_id로 뇌/손 레퍼런스 조회
2. topic으로 유사 레퍼런스 검색 (pgvector)
3. 각 플랫폼별로 LangChain 프롬프트 생성
4. OpenAI GPT-4 호출
5. generated_posts 테이블에 저장

---

## TICKET-015: 재생성 API

**타입**: `api`

**우선순위**: P2

**API 명세**:
- POST /api/regenerate
- Request: { post_id }
- Response: 새로 생성된 글

---

## TICKET-016: 글쓰기 화면 UI 구현

**타입**: `ui`

**우선순위**: P1

**화면 구성**:
- 프로필 선택 드롭다운
- 글감 입력 (textarea)
- 언어 선택 (라디오 버튼: 한글/영어/둘 다)
- 플랫폼 선택 (체크박스: 인스타/트위터/블로그...)
- "생성하기" 버튼

**UX 참조**: UX 문서 라인 576-661
