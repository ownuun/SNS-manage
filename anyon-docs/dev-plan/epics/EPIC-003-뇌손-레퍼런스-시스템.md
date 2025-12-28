# EPIC-003: 뇌/손 레퍼런스 시스템 (20% 비중)

> 레퍼런스 등록, 벡터 임베딩 및 스타일 학습, 벤치마킹 다중 등록

---

## TICKET-008: OpenAI 임베딩 서비스 구현

**타입**: `ai`

**우선순위**: P0

**목표**: OpenAI text-embedding-3-small API를 활용한 텍스트 임베딩 서비스 구현

**구현 내용**:
- LangChain + OpenAI 임베딩 API 연동
- 텍스트 → 1536차원 벡터 변환
- pgvector에 저장

---

## TICKET-009: 뇌 레퍼런스 등록 API

**타입**: `api`

**우선순위**: P1

**API 명세**:
- POST /api/references/brain
- Request: { profile_id, label, content }
- Response: 임베딩 벡터 포함한 레퍼런스 정보

---

## TICKET-010: 손 레퍼런스 등록 API

**타입**: `api`

**우선순위**: P1

**API 명세**:
- POST /api/references/hand
- Request: { profile_id, label, content }
- Response: 임베딩 벡터 포함한 레퍼런스 정보

---

## TICKET-011: 레퍼런스 등록 UI 구현

**타입**: `ui`

**우선순위**: P1

**화면 구성**:
- 뇌 레퍼런스 목록 (카드형)
- 손 레퍼런스 목록 (카드형)
- 새 레퍼런스 추가 (텍스트 입력 + "뇌에 추가"/"손에 추가" 버튼)

**UX 참조**: UX 문서 라인 512-574

---

## TICKET-012: pgvector 유사도 검색 구현

**타입**: `api`

**목표**: 주어진 텍스트와 유사한 레퍼런스 검색

**API 명세**:
- POST /api/references/search
- Request: { query_text, type: 'brain' | 'hand', top_k: 3 }
- Response: 유사도 점수와 함께 top_k개 레퍼런스 반환
