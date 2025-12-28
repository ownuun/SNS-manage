# EPIC-006: SNS 계정 연동 및 포스팅 (10% 비중)

> Instagram, Twitter 등 SNS 계정 OAuth 연동 및 자동 포스팅

**참조**: PRD.md 라인 96-103

---

## TICKET-016: Instagram API 연동

**Type**: `integration`
**Priority**: P1
**Estimated Effort**: 5시간

### 📋 Description

Instagram Graph API OAuth 연동, 자동 포스팅 기능

**참조**: TRD.md 라인 118-124

### Implementation

**src/lib/sns/instagram.ts**:

```typescript
export async function postToInstagram(
  accessToken: string,
  content: string
): Promise<void> {
  // Instagram Graph API 포스팅
  const response = await fetch(
    `https://graph.instagram.com/v18.0/me/media`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        caption: content,
        access_token: accessToken,
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Instagram posting failed')
  }
}
```

### 🔗 Blocked By

- TICKET-007 (SNS Accounts 스키마)

---

## TICKET-017: SNS 포스팅 API

**Type**: `api`
**Priority**: P1
**Estimated Effort**: 4시간

### API Endpoints

- `POST /api/sns/post` - SNS 포스팅
- `GET /api/sns/accounts` - 연동 계정 목록
- `POST /api/sns/connect` - OAuth 연동

### 🔗 Blocked By

- TICKET-016 (Instagram API)

---

## TICKET-018: SNS 연동 UI

**Type**: `ui`
**Priority**: P2
**Estimated Effort**: 3시간

### 📋 Description

설정 화면, SNS 계정 연동 UI

**참조**: UX.md 라인 1016-1076

### 🔗 Blocked By

- TICKET-017 (SNS API)

---

## 📊 Epic Summary

**Total Tickets**: 3개
**Estimated Effort**: 12시간
**Outputs**: Instagram/Twitter 자동 포스팅, OAuth 연동
