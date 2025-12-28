# Creator AI - API 명세서

**작성일**: 2025-12-29
**Base URL**: `https://creator-ai.vercel.app/api` (Production)
**Base URL**: `http://localhost:3000/api` (Development)

---

## 인증 (Authentication)

모든 API 요청은 Supabase JWT 토큰을 사용합니다.

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 공통 응답 형식

### 성공 응답
```json
{
  "success": true,
  "data": { ... }
}
```

### 에러 응답
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": { ... }
  }
}
```

### 에러 코드
- `UNAUTHORIZED` (401): 인증 필요
- `FORBIDDEN` (403): 권한 없음
- `NOT_FOUND` (404): 리소스 없음
- `INVALID_INPUT` (400): 잘못된 입력
- `RATE_LIMIT_EXCEEDED` (429): API 호출 제한 초과
- `INTERNAL_ERROR` (500): 서버 오류

---

## 인증 API (Authentication)

### POST /api/auth/signup
회원가입

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "message": "이메일 인증 메일이 발송되었습니다"
  }
}
```

---

### POST /api/auth/login
로그인

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "access_token": "jwt_token_here",
    "refresh_token": "refresh_token_here"
  }
}
```

---

### POST /api/auth/logout
로그아웃

**Response** (200):
```json
{
  "success": true,
  "message": "로그아웃되었습니다"
}
```

---

## 프로필 API (Profiles)

### GET /api/profiles
프로필 목록 조회

**Query Parameters**:
- `page` (optional): 페이지 번호 (기본값: 1)
- `limit` (optional): 페이지당 항목 수 (기본값: 10)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "uuid",
        "name": "일상 계정",
        "description": "친근하고 밝은 톤",
        "brain_count": 3,
        "hand_count": 2,
        "created_at": "2025-01-15T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2,
      "total_pages": 1
    }
  }
}
```

---

### POST /api/profiles
프로필 생성

**Request Body**:
```json
{
  "name": "전문가 계정",
  "description": "전문적이고 신뢰감 있는 톤"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "전문가 계정",
    "description": "전문적이고 신뢰감 있는 톤",
    "created_at": "2025-01-16T09:30:00Z"
  }
}
```

---

### GET /api/profiles/:id
특정 프로필 조회

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "일상 계정",
    "description": "친근하고 밝은 톤",
    "brain_references": [
      {
        "id": "uuid",
        "label": "내 글",
        "content": "오늘 카페에서 작업하면서...",
        "created_at": "2025-01-15T12:00:00Z"
      }
    ],
    "hand_references": [
      {
        "id": "uuid",
        "label": "내 글",
        "content": "오늘도 열심히 달렸어요! 화이팅...",
        "created_at": "2025-01-15T13:00:00Z"
      }
    ],
    "created_at": "2025-01-15T11:00:00Z"
  }
}
```

---

### PUT /api/profiles/:id
프로필 수정

**Request Body**:
```json
{
  "name": "업데이트된 이름",
  "description": "업데이트된 설명"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "업데이트된 이름",
    "description": "업데이트된 설명",
    "updated_at": "2025-01-16T10:00:00Z"
  }
}
```

---

### DELETE /api/profiles/:id
프로필 삭제

**Response** (200):
```json
{
  "success": true,
  "message": "프로필이 삭제되었습니다"
}
```

---

## 레퍼런스 API (References)

### POST /api/references/brain
뇌 레퍼런스 등록

**Request Body**:
```json
{
  "profile_id": "uuid",
  "label": "A 인플루언서",
  "content": "창업 초기에는 완벽한 제품보다 빠른 실행이 중요합니다..."
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "profile_id": "uuid",
    "label": "A 인플루언서",
    "content": "창업 초기에는 완벽한 제품보다...",
    "embedding": "[0.123, -0.456, ...]",
    "created_at": "2025-01-16T10:00:00Z"
  }
}
```

---

### POST /api/references/hand
손 레퍼런스 등록

**Request Body**:
```json
{
  "profile_id": "uuid",
  "label": "내 글",
  "content": "오늘도 열심히 달렸어요! 화이팅 넘치는 하루였답니다 ㅎㅎ"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "profile_id": "uuid",
    "label": "내 글",
    "content": "오늘도 열심히 달렸어요!...",
    "embedding": "[0.321, -0.654, ...]",
    "created_at": "2025-01-15T13:00:00Z"
  }
}
```

---

### GET /api/references/:id
레퍼런스 조회

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "type": "brain",
    "label": "A 인플루언서",
    "content": "창업 초기에는...",
    "created_at": "2025-01-16T10:00:00Z"
  }
}
```

---

### DELETE /api/references/:id
레퍼런스 삭제

**Response** (200):
```json
{
  "success": true,
  "message": "레퍼런스가 삭제되었습니다"
}
```

---

## AI 생성 API (Generation)

### POST /api/generate
AI 글 생성

**Request Body**:
```json
{
  "profile_id": "uuid",
  "topic": "오늘 카페에서 일한 이야기",
  "platforms": ["instagram", "twitter", "blog"],
  "language": "ko"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "generated_posts": [
      {
        "id": "uuid",
        "platform": "instagram",
        "language": "ko",
        "content": "오늘 카페에서 작업하는 시간이 정말 행복했어요 ☕\n\n...",
        "metadata": {
          "hashtags": ["#카페", "#일상", "#작업", "#힐링타임"],
          "char_count": 120,
          "tone": "friendly"
        },
        "created_at": "2025-01-17T15:00:00Z"
      },
      {
        "id": "uuid",
        "platform": "twitter",
        "language": "ko",
        "content": "카페에서 혼자 일하는 시간 = 최고의 힐링...",
        "metadata": {
          "char_count": 98,
          "tone": "casual"
        },
        "created_at": "2025-01-17T15:00:00Z"
      },
      {
        "id": "uuid",
        "platform": "blog",
        "language": "ko",
        "content": "**카페에서 일하며 찾은 나만의 시간**\n\n오늘은 집 근처 카페에서...",
        "metadata": {
          "char_count": 800,
          "tone": "narrative"
        },
        "created_at": "2025-01-17T15:00:00Z"
      }
    ]
  }
}
```

---

### POST /api/regenerate
재생성

**Request Body**:
```json
{
  "post_id": "uuid"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "platform": "instagram",
    "content": "새로 생성된 글 내용...",
    "created_at": "2025-01-17T15:30:00Z"
  }
}
```

---

## SNS 연동 API (SNS Integration)

### GET /api/sns/accounts
연동된 SNS 계정 목록

**Response** (200):
```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "id": "uuid",
        "platform": "instagram",
        "account_id": "@myinstagram",
        "account_name": "My Instagram",
        "is_active": true,
        "connected_at": "2025-01-15T16:00:00Z",
        "expires_at": "2025-03-15T00:00:00Z"
      },
      {
        "id": "uuid",
        "platform": "twitter",
        "account_id": "@mytwitter",
        "account_name": "My Twitter",
        "is_active": true,
        "connected_at": "2025-01-16T17:00:00Z",
        "expires_at": "2025-02-15T00:00:00Z"
      }
    ]
  }
}
```

---

### POST /api/sns/instagram/connect
Instagram OAuth 연동 시작

**Response** (200):
```json
{
  "success": true,
  "data": {
    "authorization_url": "https://api.instagram.com/oauth/authorize?..."
  }
}
```

---

### GET /api/sns/instagram/callback
Instagram OAuth 콜백

**Query Parameters**:
- `code`: OAuth authorization code

**Response** (302 Redirect to `/settings/sns`)

---

### POST /api/sns/post
SNS 포스팅

**Request Body**:
```json
{
  "post_ids": ["uuid1", "uuid2", "uuid3"],
  "platforms": ["instagram", "twitter"]
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "post_id": "uuid1",
        "platform": "instagram",
        "status": "posted",
        "posted_at": "2025-01-17T16:00:00Z",
        "platform_post_id": "instagram_post_id"
      },
      {
        "post_id": "uuid2",
        "platform": "twitter",
        "status": "posted",
        "posted_at": "2025-01-17T16:00:00Z",
        "platform_post_id": "twitter_post_id"
      }
    ],
    "summary": {
      "total": 2,
      "success": 2,
      "failed": 0
    }
  }
}
```

---

### DELETE /api/sns/accounts/:platform
SNS 계정 연동 해제

**Response** (200):
```json
{
  "success": true,
  "message": "Instagram 계정 연동이 해제되었습니다"
}
```

---

## 히스토리 API (History)

### GET /api/history
생성 기록 조회

**Query Parameters**:
- `page` (optional): 페이지 번호 (기본값: 1)
- `limit` (optional): 페이지당 항목 수 (기본값: 20)
- `platform` (optional): 플랫폼 필터 (instagram, twitter, blog, linkedin)
- `start_date` (optional): 시작 날짜 (ISO 8601)
- `end_date` (optional): 종료 날짜 (ISO 8601)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "id": "uuid",
        "topic": "카페에서 일한 이야기",
        "platforms": ["instagram", "twitter", "blog"],
        "posted": true,
        "created_at": "2025-01-17T15:00:00Z"
      },
      {
        "id": "uuid",
        "topic": "새로운 프로젝트 시작",
        "platforms": ["linkedin", "brunch"],
        "posted": false,
        "created_at": "2025-01-16T14:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 25,
      "total_pages": 2
    }
  }
}
```

---

### GET /api/stats
사용 통계 (대시보드)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_posts": 127,
      "this_month": 23,
      "api_usage": {
        "total_tokens": 150000,
        "cost": 15.50
      }
    },
    "platform_distribution": {
      "instagram": 45,
      "twitter": 38,
      "blog": 25,
      "linkedin": 19
    },
    "monthly_trend": [
      { "month": "2025-01", "count": 23 },
      { "month": "2024-12", "count": 31 }
    ]
  }
}
```

---

## Rate Limiting

### 무료 Tier
- **분당**: 10회
- **시간당**: 100회

### 유료 Tier (향후)
- **분당**: 60회
- **시간당**: 1,000회

### Rate Limit 초과 시 응답

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "API 호출 한도를 초과했습니다",
    "details": {
      "limit": 10,
      "remaining": 0,
      "reset_at": "2025-01-17T16:01:00Z"
    }
  }
}
```

**Response Headers**:
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1705507260
```

---

## 참고 자료

**관련 문서**:
- Architecture 문서: API 엔드포인트 설계
- ERD 문서: 데이터베이스 스키마
- TRD 문서: 기술 스택 및 인프라

**공식 문서**:
- Supabase Auth: https://supabase.com/docs/guides/auth
- OpenAI API: https://platform.openai.com/docs
- Instagram Graph API: https://developers.facebook.com/docs/instagram-api
- Twitter API v2: https://developer.twitter.com/en/docs/twitter-api
- LinkedIn API: https://learn.microsoft.com/en-us/linkedin/

---

**문서 버전**: 1.0
**최종 수정**: 2025-12-29
