# EPIC-006: SNS 계정 연동 및 포스팅 (15% 비중)

> SNS 계정 연동 (OAuth), 자동 포스팅, 수동 복사 기능

---

## TICKET-020: Instagram Graph API 연동

**타입**: `integration`

**우선순위**: P1

**구현 내용**:
- Instagram OAuth 연동
- Access Token 저장 (AES-256 암호화)
- 포스팅 API 구현 (POST /api/sns/instagram/post)

**API 명세**:
- POST /api/sns/instagram/post
- Request: { post_id, image_url? }
- Response: Instagram 포스트 URL

---

## TICKET-021: Twitter API v2 연동

**타입**: `integration`

**우선순위**: P1

**구현 내용**:
- Twitter OAuth 2.0 연동
- 트윗 포스팅 API 구현

---

## TICKET-022: SNS 계정 연동 UI

**타입**: `ui`

**우선순위**: P1

**화면 구성**:
- 연동 가능한 플랫폼 목록
- 각 플랫폼:
  - 연동됨/연동 안 됨 상태
  - "연동하기" 버튼
  - 계정 정보 표시

**UX 참조**: UX 문서 라인 1016-1076

---

## TICKET-023: 포스팅 완료 처리

**타입**: `api`

**우선순위**: P2

**기능**:
- generated_posts 테이블 업데이트 (posted = true)
- posted_at 타임스탬프 기록
- 포스팅 기록 조회 API

---

## TICKET-024: Vercel 배포 및 CI/CD 설정

**타입**: `cicd`

**우선순위**: P1

**구현 내용**:
- GitHub 연동
- Vercel 프로젝트 생성
- 환경 변수 설정
- 자동 배포 파이프라인 구성
