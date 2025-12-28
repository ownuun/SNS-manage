# EPIC-005: SNS 연동 및 포스팅

**Weight**: 10%
**Description**: SNS OAuth, 자동 포스팅, 수동 복사

---

## Overview

Creator AI의 SNS 연동 기능을 구현합니다. 주요 SNS 플랫폼(Instagram, Twitter, LinkedIn)에 대한 OAuth 인증, 자동 포스팅, 그리고 연동 불가능한 플랫폼을 위한 수동 복사 기능을 제공합니다.

### PRD Requirements

**4.8 SNS 계정 연동**
- 인스타그램, 트위터 등 주요 SNS 계정 연동
- 연동 가능한 플랫폼: 원클릭 포스팅
- 연동 불가능한 플랫폼: 복사 버튼 제공

**4.9 승인 프로세스**
- 글 생성 → 미리보기 확인 → 수정 → 최종 승인 → 포스팅

### Architecture References

**OAuth Token Security**
- SNS OAuth Token: AES-256 암호화 저장
- Refresh Token: 자동 갱신

**Database Schema** (sns_accounts)
```
id, user_id, platform, account_id, access_token(encrypted),
refresh_token, expires_at
```

### API Cost Summary

- **Instagram Graph API**: 무료
- **Twitter API v2**: Basic $100/월
- **LinkedIn API**: 무료

---

## Tickets

### TICKET-020: SNS 계정 연동 UI

**Type**: UI
**Priority**: High
**Estimated Time**: 8h
**Output**: `src/app/(dashboard)/settings/sns/page.tsx`

#### Description

SNS 계정 연동 관리 화면을 구현합니다. 사용자가 다양한 SNS 플랫폼을 연동하고 관리할 수 있는 인터페이스를 제공합니다.

#### UX Reference

**SNS Connect Screen** (라인 1017-1076)
- 인스타그램: 연동됨 (OAuth 완료)
- 트위터: 연동됨
- 블로그: 연동 불가 (수동 복사)
- 링크드인: 연동하기 버튼

#### Requirements

**기능**
- [ ] 연동 가능한 플랫폼 목록 표시 (Instagram, Twitter, LinkedIn)
- [ ] 연동 불가능한 플랫폼 표시 (Blog - 수동 복사만 가능)
- [ ] 플랫폼별 연동 상태 표시 (연동됨/연동 안됨)
- [ ] 연동하기 버튼 (미연동 플랫폼)
- [ ] 연동 해제 버튼 (연동된 플랫폼)
- [ ] 계정 정보 표시 (연동된 계정명, 프로필 이미지)
- [ ] 연동 상태 새로고침

**UI Components**
- SNS 플랫폼 카드 컴포넌트
- 연동 상태 배지 (Connected/Disconnected)
- OAuth 연동 버튼
- 연동 해제 확인 모달

**API Integration**
- GET `/api/sns/accounts` - 연동된 계정 목록 조회
- DELETE `/api/sns/accounts/[platform]` - 연동 해제
- OAuth 연동 시작: `/api/sns/[platform]/connect`

#### Technical Details

**State Management**
```typescript
interface SnsAccount {
  id: string
  platform: 'instagram' | 'twitter' | 'linkedin' | 'blog'
  accountId: string
  accountName: string
  profileImage?: string
  isConnected: boolean
  connectedAt?: string
}
```

**Platform Configuration**
```typescript
const platforms = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: InstagramIcon,
    supportsOAuth: true,
    supportsAutoPost: true
  },
  {
    id: 'twitter',
    name: 'Twitter',
    icon: TwitterIcon,
    supportsOAuth: true,
    supportsAutoPost: true
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: LinkedInIcon,
    supportsOAuth: true,
    supportsAutoPost: true
  },
  {
    id: 'blog',
    name: 'Blog',
    icon: BlogIcon,
    supportsOAuth: false,
    supportsAutoPost: false
  }
]
```

#### Acceptance Criteria

- [ ] 모든 지원 플랫폼이 카드 형태로 표시됨
- [ ] 연동 상태가 실시간으로 반영됨
- [ ] OAuth 연동 플로우가 정상 작동함
- [ ] 연동 해제 시 확인 절차를 거침
- [ ] 연동 불가능한 플랫폼은 "수동 복사만 가능" 표시
- [ ] 로딩 및 에러 상태 처리
- [ ] 모바일 반응형 디자인

#### Dependencies

- shadcn/ui Card, Badge, Button 컴포넌트
- React Query for data fetching
- TICKET-021, 022, 023 (OAuth API 엔드포인트)

---

### TICKET-021: Instagram OAuth 연동

**Type**: Integration
**Priority**: High
**Estimated Time**: 12h
**Output**: `src/app/api/sns/instagram/connect/route.ts`

#### Description

Instagram Graph API를 사용한 OAuth 2.0 인증 플로우를 구현합니다. Access Token 암호화 저장 및 자동 갱신 로직을 포함합니다.

#### Requirements

**OAuth Flow**
- [ ] Authorization URL 생성 및 리다이렉트
- [ ] Callback 처리 및 authorization code 수신
- [ ] Access token 교환
- [ ] Long-lived token으로 변환
- [ ] Refresh token 자동 갱신 스케줄링

**Token Management**
- [ ] Access token AES-256 암호화 저장
- [ ] Refresh token 저장
- [ ] Token 만료 시간 관리
- [ ] 자동 갱신 로직 (만료 7일 전)

**Account Information**
- [ ] 사용자 프로필 정보 조회
- [ ] 계정 ID 및 username 저장
- [ ] 프로필 이미지 URL 저장

#### API Endpoints

**GET `/api/sns/instagram/connect`**
- Instagram OAuth authorization URL로 리다이렉트
- State 파라미터 생성 (CSRF 방지)

**GET `/api/sns/instagram/callback`**
- Authorization code 수신
- Access token 교환
- Long-lived token 변환
- DB에 암호화 저장
- 프로필 정보 조회 및 저장
- 성공 시 설정 페이지로 리다이렉트

**GET `/api/sns/instagram/refresh`**
- Refresh token을 사용해 새 access token 발급
- 암호화 후 DB 업데이트

#### Technical Details

**Instagram Graph API Configuration**
```typescript
const INSTAGRAM_CONFIG = {
  clientId: process.env.INSTAGRAM_CLIENT_ID,
  clientSecret: process.env.INSTAGRAM_CLIENT_SECRET,
  redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sns/instagram/callback`,
  scope: ['instagram_basic', 'instagram_content_publish'],
  authUrl: 'https://api.instagram.com/oauth/authorize',
  tokenUrl: 'https://api.instagram.com/oauth/access_token',
  graphUrl: 'https://graph.instagram.com'
}
```

**Token Encryption**
```typescript
import { encrypt, decrypt } from '@/lib/crypto'

async function saveToken(userId: string, token: string) {
  const encryptedToken = await encrypt(token)
  // Save to DB
}
```

**Database Schema Integration**
```sql
INSERT INTO sns_accounts (
  user_id,
  platform,
  account_id,
  access_token,
  refresh_token,
  expires_at
) VALUES (?, 'instagram', ?, ?, ?, ?)
ON CONFLICT (user_id, platform)
DO UPDATE SET
  access_token = EXCLUDED.access_token,
  refresh_token = EXCLUDED.refresh_token,
  expires_at = EXCLUDED.expires_at
```

**Token Refresh Logic**
```typescript
async function refreshInstagramToken(accountId: string) {
  const account = await db.snsAccounts.findUnique({
    where: { id: accountId }
  })

  const decryptedRefreshToken = await decrypt(account.refresh_token)

  const response = await fetch(
    `${INSTAGRAM_CONFIG.graphUrl}/refresh_access_token?` +
    `grant_type=ig_refresh_token&access_token=${decryptedRefreshToken}`
  )

  const { access_token, expires_in } = await response.json()

  await db.snsAccounts.update({
    where: { id: accountId },
    data: {
      access_token: await encrypt(access_token),
      expires_at: new Date(Date.now() + expires_in * 1000)
    }
  })
}
```

#### Acceptance Criteria

- [ ] OAuth 인증 플로우가 정상 작동
- [ ] Access token이 AES-256으로 암호화되어 저장
- [ ] Long-lived token (60일)으로 변환
- [ ] Refresh token 자동 갱신 (만료 7일 전)
- [ ] 프로필 정보 조회 및 저장
- [ ] 에러 처리 (네트워크, API 에러, 권한 거부)
- [ ] CSRF 공격 방지 (state 파라미터)
- [ ] 중복 연동 방지

#### Dependencies

- Prisma ORM
- `@/lib/crypto` (AES-256 encryption)
- Instagram Graph API credentials (환경 변수)

#### Environment Variables

```env
INSTAGRAM_CLIENT_ID=your_instagram_app_id
INSTAGRAM_CLIENT_SECRET=your_instagram_app_secret
ENCRYPTION_KEY=your_32_byte_encryption_key
```

---

### TICKET-022: Twitter OAuth 연동

**Type**: Integration
**Priority**: High
**Estimated Time**: 12h
**Output**: `src/app/api/sns/twitter/connect/route.ts`

#### Description

Twitter API v2를 사용한 OAuth 2.0 인증 플로우를 구현합니다. Access Token 암호화 저장 및 자동 갱신 로직을 포함합니다.

#### Requirements

**OAuth Flow**
- [ ] Authorization URL 생성 및 리다이렉트 (PKCE 포함)
- [ ] Callback 처리 및 authorization code 수신
- [ ] Access token 및 Refresh token 교환
- [ ] Refresh token 자동 갱신

**Token Management**
- [ ] Access token AES-256 암호화 저장
- [ ] Refresh token 암호화 저장
- [ ] Token 만료 시간 관리 (2시간)
- [ ] 자동 갱신 로직

**Account Information**
- [ ] 사용자 프로필 정보 조회 (v2 API)
- [ ] 계정 ID 및 username 저장
- [ ] 프로필 이미지 URL 저장

#### API Endpoints

**GET `/api/sns/twitter/connect`**
- PKCE code verifier 생성 및 세션 저장
- Code challenge 생성
- Twitter OAuth 2.0 authorization URL로 리다이렉트

**GET `/api/sns/twitter/callback`**
- Authorization code 수신
- PKCE code verifier 검증
- Access token 및 Refresh token 교환
- DB에 암호화 저장
- 프로필 정보 조회 (v2/users/me)
- 성공 시 설정 페이지로 리다이렉트

**POST `/api/sns/twitter/refresh`**
- Refresh token으로 새 access token 발급
- 새 refresh token도 함께 발급
- 암호화 후 DB 업데이트

#### Technical Details

**Twitter API v2 Configuration**
```typescript
const TWITTER_CONFIG = {
  clientId: process.env.TWITTER_CLIENT_ID,
  clientSecret: process.env.TWITTER_CLIENT_SECRET,
  redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sns/twitter/callback`,
  scope: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
  authUrl: 'https://twitter.com/i/oauth2/authorize',
  tokenUrl: 'https://api.twitter.com/2/oauth2/token',
  apiUrl: 'https://api.twitter.com/2'
}
```

**PKCE Implementation**
```typescript
import crypto from 'crypto'

function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString('base64url')
}

function generateCodeChallenge(verifier: string): string {
  return crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url')
}

// In connect route
const codeVerifier = generateCodeVerifier()
const codeChallenge = generateCodeChallenge(codeVerifier)

// Store verifier in session
await setSession('twitter_code_verifier', codeVerifier)
```

**Token Exchange**
```typescript
async function exchangeCodeForToken(code: string, codeVerifier: string) {
  const credentials = Buffer.from(
    `${TWITTER_CONFIG.clientId}:${TWITTER_CONFIG.clientSecret}`
  ).toString('base64')

  const response = await fetch(TWITTER_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`
    },
    body: new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      redirect_uri: TWITTER_CONFIG.redirectUri,
      code_verifier: codeVerifier
    })
  })

  return await response.json() // { access_token, refresh_token, expires_in }
}
```

**Token Refresh Logic**
```typescript
async function refreshTwitterToken(accountId: string) {
  const account = await db.snsAccounts.findUnique({
    where: { id: accountId }
  })

  const decryptedRefreshToken = await decrypt(account.refresh_token)
  const credentials = Buffer.from(
    `${TWITTER_CONFIG.clientId}:${TWITTER_CONFIG.clientSecret}`
  ).toString('base64')

  const response = await fetch(TWITTER_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`
    },
    body: new URLSearchParams({
      refresh_token: decryptedRefreshToken,
      grant_type: 'refresh_token'
    })
  })

  const { access_token, refresh_token, expires_in } = await response.json()

  await db.snsAccounts.update({
    where: { id: accountId },
    data: {
      access_token: await encrypt(access_token),
      refresh_token: await encrypt(refresh_token),
      expires_at: new Date(Date.now() + expires_in * 1000)
    }
  })
}
```

**User Profile Fetch**
```typescript
async function getTwitterProfile(accessToken: string) {
  const response = await fetch(
    `${TWITTER_CONFIG.apiUrl}/users/me?user.fields=profile_image_url`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    }
  )

  const { data } = await response.json()
  return {
    id: data.id,
    username: data.username,
    name: data.name,
    profileImage: data.profile_image_url
  }
}
```

#### Acceptance Criteria

- [ ] OAuth 2.0 + PKCE 인증 플로우 정상 작동
- [ ] Access token 및 Refresh token 암호화 저장
- [ ] Token 자동 갱신 (만료 30분 전)
- [ ] 프로필 정보 조회 및 저장
- [ ] PKCE를 통한 보안 강화
- [ ] 에러 처리 (API 에러, 권한 거부, 네트워크 에러)
- [ ] 중복 연동 방지
- [ ] Twitter API v2 호환

#### Dependencies

- Prisma ORM
- `@/lib/crypto` (AES-256 encryption)
- `@/lib/session` (PKCE code verifier 저장)
- Twitter API v2 credentials (환경 변수)

#### Environment Variables

```env
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret
ENCRYPTION_KEY=your_32_byte_encryption_key
```

#### Notes

- Twitter API v2 Basic tier: $100/월 (월 10,000 트윗 포스팅)
- Access token 유효기간: 2시간
- Refresh token으로 갱신 시 새로운 refresh token도 발급됨

---

### TICKET-023: LinkedIn OAuth 연동

**Type**: Integration
**Priority**: High
**Estimated Time**: 10h
**Output**: `src/app/api/sns/linkedin/connect/route.ts`

#### Description

LinkedIn API를 사용한 OAuth 2.0 인증 플로우를 구현합니다. Access Token 암호화 저장 및 자동 갱신 로직을 포함합니다.

#### Requirements

**OAuth Flow**
- [ ] Authorization URL 생성 및 리다이렉트
- [ ] Callback 처리 및 authorization code 수신
- [ ] Access token 교환
- [ ] Refresh token 자동 갱신

**Token Management**
- [ ] Access token AES-256 암호화 저장
- [ ] Refresh token 암호화 저장
- [ ] Token 만료 시간 관리 (60일)
- [ ] 자동 갱신 로직

**Account Information**
- [ ] 사용자 프로필 정보 조회
- [ ] 계정 ID 및 이름 저장
- [ ] 프로필 이미지 URL 저장

#### API Endpoints

**GET `/api/sns/linkedin/connect`**
- LinkedIn OAuth authorization URL로 리다이렉트
- State 파라미터 생성 (CSRF 방지)

**GET `/api/sns/linkedin/callback`**
- Authorization code 수신
- Access token 교환
- DB에 암호화 저장
- 프로필 정보 조회
- 성공 시 설정 페이지로 리다이렉트

**POST `/api/sns/linkedin/refresh`**
- Refresh token으로 새 access token 발급
- 암호화 후 DB 업데이트

#### Technical Details

**LinkedIn API Configuration**
```typescript
const LINKEDIN_CONFIG = {
  clientId: process.env.LINKEDIN_CLIENT_ID,
  clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
  redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sns/linkedin/callback`,
  scope: ['openid', 'profile', 'w_member_social'],
  authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
  tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
  apiUrl: 'https://api.linkedin.com/v2'
}
```

**Token Exchange**
```typescript
async function exchangeCodeForToken(code: string) {
  const response = await fetch(LINKEDIN_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: LINKEDIN_CONFIG.clientId,
      client_secret: LINKEDIN_CONFIG.clientSecret,
      redirect_uri: LINKEDIN_CONFIG.redirectUri
    })
  })

  return await response.json() // { access_token, expires_in, refresh_token }
}
```

**User Profile Fetch**
```typescript
async function getLinkedInProfile(accessToken: string) {
  // Get user info
  const userInfoResponse = await fetch(
    `${LINKEDIN_CONFIG.apiUrl}/userinfo`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    }
  )

  const userInfo = await userInfoResponse.json()

  return {
    id: userInfo.sub,
    name: userInfo.name,
    email: userInfo.email,
    profileImage: userInfo.picture
  }
}
```

**Token Refresh Logic**
```typescript
async function refreshLinkedInToken(accountId: string) {
  const account = await db.snsAccounts.findUnique({
    where: { id: accountId }
  })

  const decryptedRefreshToken = await decrypt(account.refresh_token)

  const response = await fetch(LINKEDIN_CONFIG.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: decryptedRefreshToken,
      client_id: LINKEDIN_CONFIG.clientId,
      client_secret: LINKEDIN_CONFIG.clientSecret
    })
  })

  const { access_token, refresh_token, expires_in } = await response.json()

  await db.snsAccounts.update({
    where: { id: accountId },
    data: {
      access_token: await encrypt(access_token),
      refresh_token: await encrypt(refresh_token),
      expires_at: new Date(Date.now() + expires_in * 1000)
    }
  })
}
```

#### Acceptance Criteria

- [ ] OAuth 2.0 인증 플로우 정상 작동
- [ ] Access token 및 Refresh token 암호화 저장
- [ ] Token 자동 갱신 (만료 7일 전)
- [ ] 프로필 정보 조회 및 저장
- [ ] CSRF 공격 방지 (state 파라미터)
- [ ] 에러 처리 (API 에러, 권한 거부)
- [ ] 중복 연동 방지

#### Dependencies

- Prisma ORM
- `@/lib/crypto` (AES-256 encryption)
- LinkedIn API credentials (환경 변수)

#### Environment Variables

```env
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
ENCRYPTION_KEY=your_32_byte_encryption_key
```

#### Notes

- LinkedIn API는 무료
- Access token 유효기간: 60일
- Refresh token으로 갱신 가능

---

### TICKET-024: 자동 포스팅 API

**Type**: API
**Priority**: High
**Estimated Time**: 16h
**Output**: `src/app/api/sns/post/route.ts`

#### Description

승인된 콘텐츠를 연동된 SNS 플랫폼에 자동으로 포스팅하는 API를 구현합니다. 플랫폼별 API 호출, 에러 처리, 포스팅 이력 저장을 포함합니다.

#### Requirements

**Multi-Platform Posting**
- [ ] Instagram 자동 포스팅
- [ ] Twitter 자동 포스팅
- [ ] LinkedIn 자동 포스팅
- [ ] 선택한 플랫폼에만 포스팅
- [ ] 전체 플랫폼 일괄 포스팅

**Content Processing**
- [ ] 플랫폼별 텍스트 길이 제한 처리
- [ ] 이미지 첨부 지원
- [ ] 해시태그 포맷팅
- [ ] URL 단축 (필요 시)

**Error Handling**
- [ ] 플랫폼별 개별 에러 처리
- [ ] 실패한 플랫폼 재시도 로직
- [ ] 부분 성공 처리 (일부 플랫폼만 성공)
- [ ] 상세 에러 메시지 반환

**Posting History**
- [ ] 포스팅 결과 DB 저장
- [ ] 플랫폼별 포스트 ID 저장
- [ ] 포스팅 시간 기록
- [ ] 성공/실패 상태 저장

#### API Endpoints

**POST `/api/sns/post`**

Request Body:
```typescript
{
  contentId: string
  platforms: ('instagram' | 'twitter' | 'linkedin')[]
  content: {
    text: string
    images?: string[]
    hashtags?: string[]
  }
}
```

Response:
```typescript
{
  success: boolean
  results: {
    platform: string
    success: boolean
    postId?: string
    error?: string
  }[]
}
```

**GET `/api/sns/post/history`**
- 포스팅 이력 조회
- 페이지네이션 지원
- 플랫폼별 필터링

#### Technical Details

**Instagram Posting**
```typescript
async function postToInstagram(
  accountId: string,
  content: PostContent
): Promise<PostResult> {
  const account = await getDecryptedAccount(accountId)

  // 1. Create media container
  const containerResponse = await fetch(
    `${INSTAGRAM_CONFIG.graphUrl}/me/media`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${account.accessToken}`
      },
      body: JSON.stringify({
        image_url: content.images[0],
        caption: formatCaption(content.text, content.hashtags),
        access_token: account.accessToken
      })
    }
  )

  const { id: containerId } = await containerResponse.json()

  // 2. Publish media
  const publishResponse = await fetch(
    `${INSTAGRAM_CONFIG.graphUrl}/me/media_publish`,
    {
      method: 'POST',
      body: JSON.stringify({
        creation_id: containerId,
        access_token: account.accessToken
      })
    }
  )

  const { id: postId } = await publishResponse.json()

  return {
    platform: 'instagram',
    success: true,
    postId
  }
}
```

**Twitter Posting**
```typescript
async function postToTwitter(
  accountId: string,
  content: PostContent
): Promise<PostResult> {
  const account = await getDecryptedAccount(accountId)

  let mediaIds: string[] = []

  // 1. Upload media (if exists)
  if (content.images?.length) {
    for (const imageUrl of content.images) {
      const mediaId = await uploadTwitterMedia(imageUrl, account.accessToken)
      mediaIds.push(mediaId)
    }
  }

  // 2. Create tweet
  const tweetResponse = await fetch(
    `${TWITTER_CONFIG.apiUrl}/tweets`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${account.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: truncateText(content.text, 280),
        media: mediaIds.length ? { media_ids: mediaIds } : undefined
      })
    }
  )

  const { data } = await tweetResponse.json()

  return {
    platform: 'twitter',
    success: true,
    postId: data.id
  }
}
```

**LinkedIn Posting**
```typescript
async function postToLinkedIn(
  accountId: string,
  content: PostContent
): Promise<PostResult> {
  const account = await getDecryptedAccount(accountId)

  // Get person URN
  const profileResponse = await fetch(
    `${LINKEDIN_CONFIG.apiUrl}/userinfo`,
    {
      headers: {
        'Authorization': `Bearer ${account.accessToken}`
      }
    }
  )

  const { sub: personUrn } = await profileResponse.json()

  // Create post
  const postResponse = await fetch(
    `${LINKEDIN_CONFIG.apiUrl}/ugcPosts`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${account.accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify({
        author: `urn:li:person:${personUrn}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: content.text
            },
            shareMediaCategory: content.images?.length ? 'IMAGE' : 'NONE',
            media: content.images?.map(img => ({
              status: 'READY',
              media: img
            }))
          }
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
        }
      })
    }
  )

  const { id: postId } = await postResponse.json()

  return {
    platform: 'linkedin',
    success: true,
    postId
  }
}
```

**Main POST Handler**
```typescript
export async function POST(req: Request) {
  const session = await getSession()
  const { contentId, platforms, content } = await req.json()

  const results: PostResult[] = []

  for (const platform of platforms) {
    try {
      const account = await db.snsAccounts.findFirst({
        where: {
          user_id: session.userId,
          platform,
          is_connected: true
        }
      })

      if (!account) {
        results.push({
          platform,
          success: false,
          error: 'Account not connected'
        })
        continue
      }

      // Check token expiration and refresh if needed
      if (isTokenExpired(account)) {
        await refreshToken(account.id, platform)
      }

      let result: PostResult
      switch (platform) {
        case 'instagram':
          result = await postToInstagram(account.id, content)
          break
        case 'twitter':
          result = await postToTwitter(account.id, content)
          break
        case 'linkedin':
          result = await postToLinkedIn(account.id, content)
          break
      }

      results.push(result)

      // Save to posting history
      await db.postHistory.create({
        data: {
          content_id: contentId,
          platform,
          post_id: result.postId,
          status: 'success',
          posted_at: new Date()
        }
      })

    } catch (error) {
      results.push({
        platform,
        success: false,
        error: error.message
      })

      // Save failure to history
      await db.postHistory.create({
        data: {
          content_id: contentId,
          platform,
          status: 'failed',
          error_message: error.message,
          posted_at: new Date()
        }
      })
    }
  }

  const allSuccess = results.every(r => r.success)
  const anySuccess = results.some(r => r.success)

  return NextResponse.json({
    success: allSuccess,
    partial: !allSuccess && anySuccess,
    results
  })
}
```

**Helper Functions**
```typescript
function formatCaption(text: string, hashtags?: string[]): string {
  let caption = text
  if (hashtags?.length) {
    caption += '\n\n' + hashtags.map(tag => `#${tag}`).join(' ')
  }
  return caption
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - 3) + '...'
}

function isTokenExpired(account: SnsAccount): boolean {
  const expiresAt = new Date(account.expires_at)
  const now = new Date()
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  return expiresAt <= sevenDaysFromNow
}

async function getDecryptedAccount(accountId: string) {
  const account = await db.snsAccounts.findUnique({
    where: { id: accountId }
  })

  return {
    ...account,
    accessToken: await decrypt(account.access_token)
  }
}
```

#### Acceptance Criteria

- [ ] Instagram, Twitter, LinkedIn 포스팅 정상 작동
- [ ] 플랫폼별 텍스트 길이 제한 처리
- [ ] 이미지 첨부 지원
- [ ] 해시태그 자동 포맷팅
- [ ] Token 만료 시 자동 갱신
- [ ] 플랫폼별 개별 에러 처리
- [ ] 부분 성공 시나리오 처리
- [ ] 포스팅 이력 DB 저장
- [ ] 상세 에러 메시지 제공
- [ ] 재시도 로직 구현

#### Dependencies

- TICKET-021 (Instagram OAuth)
- TICKET-022 (Twitter OAuth)
- TICKET-023 (LinkedIn OAuth)
- `@/lib/crypto` (token decryption)
- Prisma ORM
- `post_history` 테이블

#### Database Schema

**post_history 테이블**
```sql
CREATE TABLE post_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES contents(id),
  platform VARCHAR(50) NOT NULL,
  post_id VARCHAR(255),
  status VARCHAR(20) NOT NULL, -- 'success' | 'failed'
  error_message TEXT,
  posted_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_post_history_content_id ON post_history(content_id);
CREATE INDEX idx_post_history_platform ON post_history(platform);
CREATE INDEX idx_post_history_posted_at ON post_history(posted_at DESC);
```

#### UX Integration Reference

**Post All Confirmation** (UX 라인 841-876)
- 포스팅 확인 화면
- 플랫폼별 자동/수동 구분
- 연동된 플랫폼: 자동 포스팅
- 연동 안된 플랫폼: "복사하기" 버튼

#### Notes

**Platform Limitations**
- Instagram: 이미지 필수, 최대 2,200자
- Twitter: 최대 280자 (미디어 포함 시 링크 차지)
- LinkedIn: 최대 3,000자

**Rate Limits**
- Instagram: 시간당 200 API 호출
- Twitter Basic: 월 10,000 트윗
- LinkedIn: 분당 100 API 호출

---

## Implementation Order

1. **Phase 1: UI Foundation**
   - TICKET-020 (SNS 연동 UI)

2. **Phase 2: OAuth Integration**
   - TICKET-021 (Instagram OAuth)
   - TICKET-022 (Twitter OAuth)
   - TICKET-023 (LinkedIn OAuth)

3. **Phase 3: Posting Engine**
   - TICKET-024 (자동 포스팅 API)

---

## Testing Checklist

### OAuth Testing
- [ ] 각 플랫폼별 OAuth 플로우 테스트
- [ ] Token 갱신 로직 테스트
- [ ] 암호화/복호화 정상 작동 확인
- [ ] CSRF 공격 방지 확인
- [ ] 중복 연동 방지 확인

### Posting Testing
- [ ] 각 플랫폼별 포스팅 성공
- [ ] 이미지 첨부 포스팅
- [ ] 해시태그 포함 포스팅
- [ ] 텍스트 길이 제한 처리
- [ ] 에러 처리 (네트워크, API 에러)
- [ ] 부분 성공 시나리오
- [ ] Token 만료 시 자동 갱신

### UI Testing
- [ ] 연동 상태 정확히 표시
- [ ] OAuth 플로우 정상 작동
- [ ] 연동 해제 정상 작동
- [ ] 로딩 상태 표시
- [ ] 에러 메시지 표시
- [ ] 모바일 반응형

---

## Risk & Mitigation

### API Cost Risk
- **Risk**: Twitter API 비용 ($100/월)
- **Mitigation**: 사용량 모니터링, 월간 포스팅 제한 설정

### Token Security Risk
- **Risk**: Access token 노출
- **Mitigation**: AES-256 암호화, 환경 변수 관리, .env 파일 .gitignore

### API Rate Limit Risk
- **Risk**: Rate limit 초과
- **Mitigation**: 요청 간격 조절, 큐 시스템 도입, 재시도 로직

### OAuth Callback Risk
- **Risk**: Callback URL 불일치
- **Mitigation**: 환경별 URL 설정, 검증 로직 추가

---

## Environment Variables Required

```env
# Instagram
INSTAGRAM_CLIENT_ID=
INSTAGRAM_CLIENT_SECRET=

# Twitter
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=

# LinkedIn
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=

# Encryption
ENCRYPTION_KEY=

# App URL
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## Documentation

각 티켓 완료 시 다음 문서를 업데이트하세요:
- API 엔드포인트 문서
- OAuth 설정 가이드
- 환경 변수 설정 가이드
- 포스팅 API 사용 가이드
