# EPIC-006: SNS 계정 연동 & 포스팅

## Epic 개요

**Epic ID**: EPIC-006
**Epic 제목**: SNS 계정 연동 & 포스팅
**Epic 가중치**: 10%
**Epic 설명**: OAuth 연동 (인스타그램, 트위터, 링크드인), 자동 포스팅, 승인 프로세스

## PRD 요구사항

### 4.8 SNS 계정 연동
- 인스타그램, 트위터 등 주요 SNS 계정 연동
- 연동 가능한 플랫폼: 원클릭 포스팅
- 연동 불가능한 플랫폼: 복사 버튼 제공

### 4.9 승인 프로세스
- 글 생성 → 미리보기 확인 → 수정 → 최종 승인 → 포스팅
- 실수로 잘못된 글 올리는 것 방지

## 아키텍처 개요

### SNS 포스팅 플로우
1. 사용자: "전체 승인 및 포스팅" 클릭
2. Next.js → Supabase DB: SNS 계정 연동 정보 조회
3. DB → Next.js: Access Token 반환
4. Next.js → SNS API: POST /instagram/media (인스타그램 API)
5. SNS API → Next.js: 포스팅 성공
6. Next.js → SNS API: POST /tweets (트위터 API)
7. SNS API → Next.js: 포스팅 성공
8. Next.js → DB: 포스팅 기록 저장
9. Next.js → 사용자: "포스팅 완료!" 알림

### SNS API 연동
- 인스타그램: Instagram Graph API (무료, Meta)
- 트위터/X: Twitter API v2 (Basic: $100/월)
- 링크드인: LinkedIn API (무료)
- 블로그: 복사 버튼 제공 (API 없음)

## 데이터베이스 스키마

### sns_accounts (SNS 계정 연동)
```sql
CREATE TABLE sns_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('instagram', 'twitter', 'linkedin', 'facebook', 'tiktok', 'youtube')),
    account_id VARCHAR(255) NOT NULL,
    account_name VARCHAR(255),
    access_token TEXT NOT NULL,  -- AES-256 암호화
    refresh_token TEXT,  -- AES-256 암호화
    expires_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, platform, account_id)
);

CREATE INDEX idx_sns_accounts_user_platform ON sns_accounts(user_id, platform, is_active);
```

### posting_logs (포스팅 기록)
```sql
CREATE TABLE posting_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES generated_contents(id) ON DELETE CASCADE,
    sns_account_id UUID NOT NULL REFERENCES sns_accounts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
    platform_post_id VARCHAR(255),  -- SNS 플랫폼에서 발급한 포스트 ID
    error_message TEXT,
    posted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posting_logs_user_content ON posting_logs(user_id, content_id);
CREATE INDEX idx_posting_logs_status ON posting_logs(status, created_at);
```

---

## 티켓 분해

### TASK-006-001: SNS 계정 연동 데이터베이스 스키마 구축

**우선순위**: P0 (Critical)
**스토리 포인트**: 3
**담당**: Backend Developer

#### 상세 설명
SNS 계정 연동 및 포스팅 기록을 저장할 데이터베이스 테이블을 생성합니다.

#### 기술 요구사항
- Supabase PostgreSQL 마이그레이션 파일 작성
- `sns_accounts` 테이블: Access Token 암호화 저장
- `posting_logs` 테이블: 포스팅 성공/실패 이력 관리
- RLS (Row Level Security) 정책 적용

#### 구현 상세

**마이그레이션 파일**: `supabase/migrations/20250129_sns_accounts.sql`

```sql
-- sns_accounts 테이블 생성
CREATE TABLE sns_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('instagram', 'twitter', 'linkedin', 'facebook', 'tiktok', 'youtube')),
    account_id VARCHAR(255) NOT NULL,
    account_name VARCHAR(255),
    access_token TEXT NOT NULL,  -- AES-256 암호화된 토큰
    refresh_token TEXT,
    expires_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, platform, account_id)
);

-- posting_logs 테이블 생성
CREATE TABLE posting_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES generated_contents(id) ON DELETE CASCADE,
    sns_account_id UUID NOT NULL REFERENCES sns_accounts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
    platform_post_id VARCHAR(255),
    error_message TEXT,
    posted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 인덱스 생성
CREATE INDEX idx_sns_accounts_user_platform ON sns_accounts(user_id, platform, is_active);
CREATE INDEX idx_posting_logs_user_content ON posting_logs(user_id, content_id);
CREATE INDEX idx_posting_logs_status ON posting_logs(status, created_at);

-- RLS 활성화
ALTER TABLE sns_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE posting_logs ENABLE ROW LEVEL SECURITY;

-- RLS 정책 (사용자는 자신의 데이터만 접근 가능)
CREATE POLICY "Users can view own SNS accounts" ON sns_accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own SNS accounts" ON sns_accounts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own SNS accounts" ON sns_accounts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own SNS accounts" ON sns_accounts
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own posting logs" ON posting_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own posting logs" ON posting_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/db/sns-accounts.test.ts`

```typescript
describe('SNS Accounts Database Schema', () => {
  it('should create sns_account with valid platform', async () => {
    const account = await supabase
      .from('sns_accounts')
      .insert({
        user_id: testUserId,
        platform: 'instagram',
        account_id: 'insta_123',
        account_name: '@test_user',
        access_token: encryptedToken,
        is_active: true
      })
      .select()
      .single();

    expect(account.data).toBeDefined();
    expect(account.data.platform).toBe('instagram');
  });

  it('should reject invalid platform', async () => {
    const account = await supabase
      .from('sns_accounts')
      .insert({
        user_id: testUserId,
        platform: 'invalid_platform',
        account_id: 'test_123'
      });

    expect(account.error).toBeDefined();
  });

  it('should enforce unique constraint on user_id + platform + account_id', async () => {
    await supabase.from('sns_accounts').insert({
      user_id: testUserId,
      platform: 'twitter',
      account_id: 'twitter_123'
    });

    const duplicate = await supabase.from('sns_accounts').insert({
      user_id: testUserId,
      platform: 'twitter',
      account_id: 'twitter_123'
    });

    expect(duplicate.error).toBeDefined();
  });

  it('should cascade delete posting_logs when sns_account is deleted', async () => {
    const { data: account } = await supabase
      .from('sns_accounts')
      .insert({ user_id: testUserId, platform: 'instagram', account_id: 'test' })
      .select()
      .single();

    await supabase.from('posting_logs').insert({
      user_id: testUserId,
      content_id: testContentId,
      sns_account_id: account.id,
      platform: 'instagram',
      status: 'success'
    });

    await supabase.from('sns_accounts').delete().eq('id', account.id);

    const { data: logs } = await supabase
      .from('posting_logs')
      .select()
      .eq('sns_account_id', account.id);

    expect(logs).toHaveLength(0);
  });
});
```

#### 완료 조건 (DoD)
- [ ] 마이그레이션 파일 작성 완료
- [ ] 로컬 Supabase에서 마이그레이션 성공
- [ ] RLS 정책 적용 및 테스트 완료
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-002: Access Token 암호화 유틸리티 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 5
**담당**: Backend Developer

#### 상세 설명
SNS Access Token 및 Refresh Token을 AES-256-GCM으로 암호화하여 안전하게 저장하고 복호화하는 유틸리티를 개발합니다.

#### 기술 요구사항
- AES-256-GCM 암호화 알고리즘 사용
- 환경변수에서 암호화 키 관리 (`ENCRYPTION_KEY`)
- Salt 및 IV (Initialization Vector) 자동 생성
- 암호화된 데이터 형식: `{iv}:{authTag}:{encryptedData}` (Base64 인코딩)

#### 구현 상세

**파일 경로**: `lib/crypto/encryption.ts`

```typescript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16;

/**
 * 환경변수에서 암호화 키 로드 (32바이트)
 */
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is not set');
  }

  // 키가 Hex 형식이라고 가정
  const buffer = Buffer.from(key, 'hex');

  if (buffer.length !== KEY_LENGTH) {
    throw new Error(`ENCRYPTION_KEY must be ${KEY_LENGTH} bytes (64 hex characters)`);
  }

  return buffer;
}

/**
 * 데이터 암호화
 * @param plaintext - 암호화할 평문
 * @returns 암호화된 문자열 (형식: iv:authTag:encryptedData)
 */
export function encrypt(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');

  const authTag = cipher.getAuthTag();

  // 형식: iv:authTag:encryptedData (모두 Base64)
  return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted}`;
}

/**
 * 데이터 복호화
 * @param ciphertext - 암호화된 문자열
 * @returns 복호화된 평문
 */
export function decrypt(ciphertext: string): string {
  const key = getEncryptionKey();

  const parts = ciphertext.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid ciphertext format');
  }

  const iv = Buffer.from(parts[0], 'base64');
  const authTag = Buffer.from(parts[1], 'base64');
  const encrypted = parts[2];

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * 암호화 키 생성 (개발/배포 시 사용)
 * @returns 32바이트 랜덤 키 (Hex 형식)
 */
export function generateEncryptionKey(): string {
  return crypto.randomBytes(KEY_LENGTH).toString('hex');
}
```

**환경변수 설정**: `.env.local`

```bash
# 암호화 키 (64자리 Hex, 32바이트)
# 프로덕션 환경에서는 반드시 안전하게 관리
ENCRYPTION_KEY=your_64_character_hex_key_here
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/lib/crypto/encryption.test.ts`

```typescript
import { encrypt, decrypt, generateEncryptionKey } from '@/lib/crypto/encryption';

describe('Encryption Utility', () => {
  beforeAll(() => {
    // 테스트용 암호화 키 설정
    process.env.ENCRYPTION_KEY = generateEncryptionKey();
  });

  it('should encrypt and decrypt text correctly', () => {
    const plaintext = 'my_access_token_12345';
    const encrypted = encrypt(plaintext);
    const decrypted = decrypt(encrypted);

    expect(decrypted).toBe(plaintext);
  });

  it('should generate different ciphertext for same plaintext', () => {
    const plaintext = 'same_token';
    const encrypted1 = encrypt(plaintext);
    const encrypted2 = encrypt(plaintext);

    expect(encrypted1).not.toBe(encrypted2); // IV가 다르므로
    expect(decrypt(encrypted1)).toBe(plaintext);
    expect(decrypt(encrypted2)).toBe(plaintext);
  });

  it('should throw error if ENCRYPTION_KEY is not set', () => {
    const originalKey = process.env.ENCRYPTION_KEY;
    delete process.env.ENCRYPTION_KEY;

    expect(() => encrypt('test')).toThrow('ENCRYPTION_KEY environment variable is not set');

    process.env.ENCRYPTION_KEY = originalKey;
  });

  it('should throw error for invalid ciphertext format', () => {
    expect(() => decrypt('invalid_format')).toThrow('Invalid ciphertext format');
  });

  it('should throw error for tampered ciphertext', () => {
    const encrypted = encrypt('test');
    const tampered = encrypted.replace(/.$/, 'X'); // 마지막 문자 변경

    expect(() => decrypt(tampered)).toThrow();
  });

  it('should handle Unicode characters', () => {
    const plaintext = '한글 토큰 🔐 émojis';
    const encrypted = encrypt(plaintext);
    const decrypted = decrypt(encrypted);

    expect(decrypted).toBe(plaintext);
  });

  it('should generate valid encryption key', () => {
    const key = generateEncryptionKey();
    expect(key).toHaveLength(64); // 32 bytes = 64 hex characters
    expect(/^[0-9a-f]{64}$/i.test(key)).toBe(true);
  });
});
```

#### 보안 고려사항
1. **키 관리**: `ENCRYPTION_KEY`는 환경변수로 관리하며, 소스코드에 하드코딩 금지
2. **키 로테이션**: 정기적으로 암호화 키 변경 (재암호화 필요)
3. **접근 제어**: 암호화/복호화 함수는 서버 사이드에서만 호출
4. **로깅 금지**: 평문 토큰은 로그에 기록하지 않음

#### 완료 조건 (DoD)
- [ ] 암호화/복호화 함수 구현 완료
- [ ] AES-256-GCM 알고리즘 적용
- [ ] 유닛 테스트 7개 이상 작성 및 통과
- [ ] 환경변수 설정 가이드 작성
- [ ] 보안 리뷰 승인

---

### TASK-006-003: Instagram OAuth 연동 API 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 8
**담당**: Backend Developer

#### 상세 설명
Instagram Graph API를 사용하여 OAuth 2.0 인증 플로우를 구현하고, Access Token을 암호화하여 저장합니다.

#### 기술 요구사항
- Instagram Graph API (Meta for Developers)
- OAuth 2.0 Authorization Code Flow
- Callback URL: `/api/auth/instagram/callback`
- Scope: `instagram_basic`, `instagram_content_publish`

#### OAuth 플로우
1. 사용자: "Instagram 연동" 버튼 클릭
2. Next.js → Instagram: 인증 페이지 리디렉션
3. 사용자: Instagram 계정 로그인 및 권한 승인
4. Instagram → Next.js: Authorization Code 반환 (callback)
5. Next.js → Instagram API: Access Token 요청 (code 교환)
6. Instagram API → Next.js: Access Token 및 User ID 반환
7. Next.js: Token 암호화 후 DB 저장

#### 구현 상세

**API Route**: `app/api/auth/instagram/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

const INSTAGRAM_APP_ID = process.env.INSTAGRAM_APP_ID!;
const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_APP_SECRET!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/instagram/callback`;

/**
 * Instagram OAuth 인증 시작
 * GET /api/auth/instagram
 */
export async function GET(request: NextRequest) {
  const scope = 'instagram_basic,instagram_content_publish';

  const authUrl = new URL('https://api.instagram.com/oauth/authorize');
  authUrl.searchParams.set('client_id', INSTAGRAM_APP_ID);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('response_type', 'code');

  // State parameter로 CSRF 방지
  const state = crypto.randomUUID();
  authUrl.searchParams.set('state', state);

  // State를 세션 또는 쿠키에 저장
  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set('instagram_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600 // 10분
  });

  return response;
}
```

**Callback API Route**: `app/api/auth/instagram/callback/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encrypt } from '@/lib/crypto/encryption';

const INSTAGRAM_APP_ID = process.env.INSTAGRAM_APP_ID!;
const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_APP_SECRET!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/instagram/callback`;

/**
 * Instagram OAuth Callback
 * GET /api/auth/instagram/callback?code=...&state=...
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // 에러 처리
  if (error) {
    return NextResponse.redirect(`/settings/sns?error=${error}`);
  }

  // State 검증 (CSRF 방지)
  const savedState = request.cookies.get('instagram_oauth_state')?.value;
  if (!state || state !== savedState) {
    return NextResponse.redirect('/settings/sns?error=invalid_state');
  }

  if (!code) {
    return NextResponse.redirect('/settings/sns?error=no_code');
  }

  try {
    // 1. Access Token 교환
    const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: INSTAGRAM_APP_ID,
        client_secret: INSTAGRAM_APP_SECRET,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI,
        code
      })
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const tokenData = await tokenResponse.json();
    const { access_token, user_id } = tokenData;

    // 2. 사용자 프로필 조회 (username 가져오기)
    const profileResponse = await fetch(
      `https://graph.instagram.com/${user_id}?fields=username&access_token=${access_token}`
    );
    const profileData = await profileResponse.json();
    const username = profileData.username;

    // 3. Supabase에 저장
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect('/login?error=unauthorized');
    }

    // Access Token 암호화
    const encryptedToken = encrypt(access_token);

    // DB에 저장 (UPSERT)
    const { error: dbError } = await supabase
      .from('sns_accounts')
      .upsert({
        user_id: user.id,
        platform: 'instagram',
        account_id: user_id,
        account_name: `@${username}`,
        access_token: encryptedToken,
        is_active: true,
        expires_at: null // Instagram 토큰은 만료되지 않음 (장기 토큰)
      }, {
        onConflict: 'user_id,platform,account_id'
      });

    if (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.redirect('/settings/sns?error=db_error');
    }

    // 성공 리디렉션
    const response = NextResponse.redirect('/settings/sns?success=instagram_connected');
    response.cookies.delete('instagram_oauth_state');
    return response;

  } catch (error) {
    console.error('Instagram OAuth error:', error);
    return NextResponse.redirect('/settings/sns?error=oauth_failed');
  }
}
```

**환경변수**: `.env.local`

```bash
INSTAGRAM_APP_ID=your_instagram_app_id
INSTAGRAM_APP_SECRET=your_instagram_app_secret
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/api/auth/instagram.test.ts`

```typescript
import { GET as instagramAuth } from '@/app/api/auth/instagram/route';
import { GET as instagramCallback } from '@/app/api/auth/instagram/callback/route';

describe('Instagram OAuth Flow', () => {
  it('should redirect to Instagram authorization URL', async () => {
    const request = new Request('http://localhost:3000/api/auth/instagram');
    const response = await instagramAuth(request as any);

    expect(response.status).toBe(307); // Redirect
    const location = response.headers.get('location');
    expect(location).toContain('api.instagram.com/oauth/authorize');
    expect(location).toContain('client_id=');
    expect(location).toContain('scope=instagram_basic,instagram_content_publish');
  });

  it('should set state cookie for CSRF protection', async () => {
    const request = new Request('http://localhost:3000/api/auth/instagram');
    const response = await instagramAuth(request as any);

    const setCookie = response.headers.get('set-cookie');
    expect(setCookie).toContain('instagram_oauth_state=');
  });

  it('should handle callback with valid code', async () => {
    // Mock Instagram API
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ // Token exchange
        ok: true,
        json: async () => ({ access_token: 'mock_token', user_id: '12345' })
      })
      .mockResolvedValueOnce({ // Profile fetch
        ok: true,
        json: async () => ({ username: 'testuser' })
      });

    const request = new Request(
      'http://localhost:3000/api/auth/instagram/callback?code=test_code&state=test_state'
    );
    request.cookies.set('instagram_oauth_state', 'test_state');

    const response = await instagramCallback(request as any);

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toContain('success=instagram_connected');
  });

  it('should reject callback with invalid state (CSRF)', async () => {
    const request = new Request(
      'http://localhost:3000/api/auth/instagram/callback?code=test_code&state=wrong_state'
    );
    request.cookies.set('instagram_oauth_state', 'correct_state');

    const response = await instagramCallback(request as any);

    expect(response.headers.get('location')).toContain('error=invalid_state');
  });

  it('should handle Instagram API errors gracefully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400
    });

    const request = new Request(
      'http://localhost:3000/api/auth/instagram/callback?code=invalid_code&state=test_state'
    );
    request.cookies.set('instagram_oauth_state', 'test_state');

    const response = await instagramCallback(request as any);

    expect(response.headers.get('location')).toContain('error=oauth_failed');
  });
});
```

#### API 명세

**Request (인증 시작)**
```
GET /api/auth/instagram
```

**Response**
```
302 Redirect
Location: https://api.instagram.com/oauth/authorize?client_id=...
Set-Cookie: instagram_oauth_state=...; HttpOnly
```

**Request (Callback)**
```
GET /api/auth/instagram/callback?code={authorization_code}&state={state}
Cookie: instagram_oauth_state={state}
```

**Response (성공)**
```
302 Redirect
Location: /settings/sns?success=instagram_connected
```

**Response (실패)**
```
302 Redirect
Location: /settings/sns?error={error_code}
```

#### 완료 조건 (DoD)
- [ ] OAuth 2.0 인증 플로우 구현 완료
- [ ] Access Token 암호화 저장 구현
- [ ] CSRF 방지 (State parameter) 구현
- [ ] 유닛 테스트 5개 이상 작성 및 통과
- [ ] Instagram App 등록 및 테스트 완료
- [ ] 코드 리뷰 승인

---

### TASK-006-004: Twitter/X OAuth 연동 API 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 8
**담당**: Backend Developer

#### 상세 설명
Twitter API v2를 사용하여 OAuth 2.0 인증 플로우를 구현하고, Access Token 및 Refresh Token을 암호화하여 저장합니다.

#### 기술 요구사항
- Twitter API v2 (Basic: $100/월)
- OAuth 2.0 Authorization Code Flow with PKCE
- Callback URL: `/api/auth/twitter/callback`
- Scope: `tweet.read`, `tweet.write`, `users.read`

#### OAuth 플로우 (PKCE)
1. 사용자: "Twitter 연동" 버튼 클릭
2. Next.js: Code Verifier 및 Code Challenge 생성
3. Next.js → Twitter: 인증 페이지 리디렉션 (challenge 포함)
4. 사용자: Twitter 계정 로그인 및 권한 승인
5. Twitter → Next.js: Authorization Code 반환
6. Next.js → Twitter API: Access Token 요청 (code + verifier)
7. Twitter API → Next.js: Access Token, Refresh Token 반환
8. Next.js: Token 암호화 후 DB 저장

#### 구현 상세

**유틸리티**: `lib/oauth/pkce.ts`

```typescript
import crypto from 'crypto';

/**
 * PKCE Code Verifier 생성 (43-128자의 랜덤 문자열)
 */
export function generateCodeVerifier(): string {
  return crypto
    .randomBytes(32)
    .toString('base64url'); // URL-safe Base64
}

/**
 * Code Challenge 생성 (SHA-256 해시)
 */
export function generateCodeChallenge(verifier: string): string {
  return crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');
}
```

**API Route**: `app/api/auth/twitter/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { generateCodeVerifier, generateCodeChallenge } from '@/lib/oauth/pkce';

const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/twitter/callback`;

/**
 * Twitter OAuth 인증 시작
 * GET /api/auth/twitter
 */
export async function GET(request: NextRequest) {
  const scope = 'tweet.read tweet.write users.read offline.access';

  // PKCE Code Verifier 및 Challenge 생성
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  const authUrl = new URL('https://twitter.com/i/oauth2/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', TWITTER_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  // State parameter로 CSRF 방지
  const state = crypto.randomUUID();
  authUrl.searchParams.set('state', state);

  // State와 Code Verifier를 세션에 저장
  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set('twitter_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600
  });
  response.cookies.set('twitter_code_verifier', codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600
  });

  return response;
}
```

**Callback API Route**: `app/api/auth/twitter/callback/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encrypt } from '@/lib/crypto/encryption';

const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID!;
const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/twitter/callback`;

/**
 * Twitter OAuth Callback
 * GET /api/auth/twitter/callback?code=...&state=...
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(`/settings/sns?error=${error}`);
  }

  // State 검증
  const savedState = request.cookies.get('twitter_oauth_state')?.value;
  if (!state || state !== savedState) {
    return NextResponse.redirect('/settings/sns?error=invalid_state');
  }

  // Code Verifier 가져오기
  const codeVerifier = request.cookies.get('twitter_code_verifier')?.value;
  if (!codeVerifier) {
    return NextResponse.redirect('/settings/sns?error=missing_verifier');
  }

  if (!code) {
    return NextResponse.redirect('/settings/sns?error=no_code');
  }

  try {
    // 1. Access Token 교환
    const credentials = Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`).toString('base64');

    const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`
      },
      body: new URLSearchParams({
        code,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI,
        code_verifier: codeVerifier
      })
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const tokenData = await tokenResponse.json();
    const { access_token, refresh_token, expires_in } = tokenData;

    // 2. 사용자 프로필 조회
    const userResponse = await fetch('https://api.twitter.com/2/users/me', {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });
    const userData = await userResponse.json();
    const { id: userId, username } = userData.data;

    // 3. Supabase에 저장
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect('/login?error=unauthorized');
    }

    // Token 암호화
    const encryptedAccessToken = encrypt(access_token);
    const encryptedRefreshToken = refresh_token ? encrypt(refresh_token) : null;

    // 만료 시간 계산
    const expiresAt = new Date(Date.now() + expires_in * 1000);

    // DB에 저장
    const { error: dbError } = await supabase
      .from('sns_accounts')
      .upsert({
        user_id: user.id,
        platform: 'twitter',
        account_id: userId,
        account_name: `@${username}`,
        access_token: encryptedAccessToken,
        refresh_token: encryptedRefreshToken,
        expires_at: expiresAt.toISOString(),
        is_active: true
      }, {
        onConflict: 'user_id,platform,account_id'
      });

    if (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.redirect('/settings/sns?error=db_error');
    }

    // 성공 리디렉션
    const response = NextResponse.redirect('/settings/sns?success=twitter_connected');
    response.cookies.delete('twitter_oauth_state');
    response.cookies.delete('twitter_code_verifier');
    return response;

  } catch (error) {
    console.error('Twitter OAuth error:', error);
    return NextResponse.redirect('/settings/sns?error=oauth_failed');
  }
}
```

**환경변수**: `.env.local`

```bash
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/api/auth/twitter.test.ts`

```typescript
import { generateCodeVerifier, generateCodeChallenge } from '@/lib/oauth/pkce';
import { GET as twitterAuth } from '@/app/api/auth/twitter/route';

describe('PKCE Utility', () => {
  it('should generate valid code verifier', () => {
    const verifier = generateCodeVerifier();
    expect(verifier.length).toBeGreaterThanOrEqual(43);
    expect(verifier.length).toBeLessThanOrEqual(128);
  });

  it('should generate consistent code challenge', () => {
    const verifier = 'test_verifier_12345';
    const challenge1 = generateCodeChallenge(verifier);
    const challenge2 = generateCodeChallenge(verifier);
    expect(challenge1).toBe(challenge2);
  });

  it('should generate different challenges for different verifiers', () => {
    const challenge1 = generateCodeChallenge('verifier1');
    const challenge2 = generateCodeChallenge('verifier2');
    expect(challenge1).not.toBe(challenge2);
  });
});

describe('Twitter OAuth Flow', () => {
  it('should redirect to Twitter authorization URL with PKCE', async () => {
    const request = new Request('http://localhost:3000/api/auth/twitter');
    const response = await twitterAuth(request as any);

    expect(response.status).toBe(307);
    const location = response.headers.get('location');
    expect(location).toContain('twitter.com/i/oauth2/authorize');
    expect(location).toContain('code_challenge=');
    expect(location).toContain('code_challenge_method=S256');
  });

  it('should set state and verifier cookies', async () => {
    const request = new Request('http://localhost:3000/api/auth/twitter');
    const response = await twitterAuth(request as any);

    const cookies = response.headers.getSetCookie();
    expect(cookies.some(c => c.includes('twitter_oauth_state='))).toBe(true);
    expect(cookies.some(c => c.includes('twitter_code_verifier='))).toBe(true);
  });

  it('should handle token refresh', async () => {
    const refreshToken = 'mock_refresh_token';

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        access_token: 'new_access_token',
        refresh_token: 'new_refresh_token',
        expires_in: 7200
      })
    });

    // Token refresh 로직 테스트
    // (별도 API route 또는 서비스 함수에서 구현)
  });
});
```

#### Token Refresh 로직

**서비스 함수**: `lib/services/twitter-token-refresh.ts`

```typescript
import { createClient } from '@/lib/supabase/server';
import { encrypt, decrypt } from '@/lib/crypto/encryption';

/**
 * Twitter Access Token 갱신
 */
export async function refreshTwitterToken(accountId: string): Promise<void> {
  const supabase = createClient();

  // 계정 정보 조회
  const { data: account } = await supabase
    .from('sns_accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (!account || !account.refresh_token) {
    throw new Error('No refresh token available');
  }

  const refreshToken = decrypt(account.refresh_token);

  // Token 갱신 요청
  const credentials = Buffer.from(
    `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
  ).toString('base64');

  const response = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  });

  if (!response.ok) {
    throw new Error('Failed to refresh token');
  }

  const data = await response.json();
  const { access_token, refresh_token: newRefreshToken, expires_in } = data;

  // DB 업데이트
  await supabase
    .from('sns_accounts')
    .update({
      access_token: encrypt(access_token),
      refresh_token: newRefreshToken ? encrypt(newRefreshToken) : account.refresh_token,
      expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', accountId);
}
```

#### 완료 조건 (DoD)
- [ ] OAuth 2.0 with PKCE 인증 플로우 구현
- [ ] Access Token 및 Refresh Token 암호화 저장
- [ ] Token 갱신 로직 구현
- [ ] 유닛 테스트 6개 이상 작성 및 통과
- [ ] Twitter Developer Account 등록 및 테스트
- [ ] 코드 리뷰 승인

---

### TASK-006-005: LinkedIn OAuth 연동 API 개발

**우선순위**: P1 (High)
**스토리 포인트**: 8
**담당**: Backend Developer

#### 상세 설명
LinkedIn API를 사용하여 OAuth 2.0 인증 플로우를 구현하고, Access Token을 암호화하여 저장합니다.

#### 기술 요구사항
- LinkedIn API (무료)
- OAuth 2.0 Authorization Code Flow
- Callback URL: `/api/auth/linkedin/callback`
- Scope: `w_member_social`, `r_liteprofile`

#### 구현 상세

**API Route**: `app/api/auth/linkedin/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/linkedin/callback`;

/**
 * LinkedIn OAuth 인증 시작
 */
export async function GET(request: NextRequest) {
  const scope = 'w_member_social r_liteprofile';

  const authUrl = new URL('https://www.linkedin.com/oauth/v2/authorization');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', LINKEDIN_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('scope', scope);

  const state = crypto.randomUUID();
  authUrl.searchParams.set('state', state);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set('linkedin_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600
  });

  return response;
}
```

**Callback API Route**: `app/api/auth/linkedin/callback/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encrypt } from '@/lib/crypto/encryption';

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID!;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET!;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/linkedin/callback`;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(`/settings/sns?error=${error}`);
  }

  const savedState = request.cookies.get('linkedin_oauth_state')?.value;
  if (!state || state !== savedState) {
    return NextResponse.redirect('/settings/sns?error=invalid_state');
  }

  if (!code) {
    return NextResponse.redirect('/settings/sns?error=no_code');
  }

  try {
    // Access Token 교환
    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: REDIRECT_URI
      })
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const tokenData = await tokenResponse.json();
    const { access_token, expires_in } = tokenData;

    // 사용자 프로필 조회
    const profileResponse = await fetch('https://api.linkedin.com/v2/me', {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });
    const profileData = await profileResponse.json();
    const userId = profileData.id;
    const name = `${profileData.localizedFirstName} ${profileData.localizedLastName}`;

    // Supabase 저장
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect('/login?error=unauthorized');
    }

    const encryptedToken = encrypt(access_token);
    const expiresAt = new Date(Date.now() + expires_in * 1000);

    await supabase
      .from('sns_accounts')
      .upsert({
        user_id: user.id,
        platform: 'linkedin',
        account_id: userId,
        account_name: name,
        access_token: encryptedToken,
        expires_at: expiresAt.toISOString(),
        is_active: true
      }, {
        onConflict: 'user_id,platform,account_id'
      });

    const response = NextResponse.redirect('/settings/sns?success=linkedin_connected');
    response.cookies.delete('linkedin_oauth_state');
    return response;

  } catch (error) {
    console.error('LinkedIn OAuth error:', error);
    return NextResponse.redirect('/settings/sns?error=oauth_failed');
  }
}
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/api/auth/linkedin.test.ts`

```typescript
import { GET as linkedinAuth } from '@/app/api/auth/linkedin/route';

describe('LinkedIn OAuth Flow', () => {
  it('should redirect to LinkedIn authorization URL', async () => {
    const request = new Request('http://localhost:3000/api/auth/linkedin');
    const response = await linkedinAuth(request as any);

    expect(response.status).toBe(307);
    const location = response.headers.get('location');
    expect(location).toContain('linkedin.com/oauth/v2/authorization');
    expect(location).toContain('scope=w_member_social r_liteprofile');
  });

  it('should handle successful callback', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ access_token: 'mock_token', expires_in: 5184000 })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 'linkedin_123',
          localizedFirstName: 'John',
          localizedLastName: 'Doe'
        })
      });

    // Test callback logic
  });
});
```

#### 완료 조건 (DoD)
- [ ] OAuth 2.0 인증 플로우 구현
- [ ] Access Token 암호화 저장
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] LinkedIn App 등록 및 테스트
- [ ] 코드 리뷰 승인

---

### TASK-006-006: Instagram 자동 포스팅 API 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 8
**담당**: Backend Developer

#### 상세 설명
Instagram Graph API를 사용하여 텍스트 및 이미지를 Instagram에 자동으로 포스팅하는 API를 개발합니다.

#### 기술 요구사항
- Instagram Graph API
- 이미지 업로드 지원 (Media Container 생성 → Publish)
- 포스팅 성공/실패 로깅
- 에러 핸들링 (Rate Limit, Invalid Token 등)

#### Instagram Posting Flow
1. 이미지 URL 준비 (공개 URL 필요)
2. Media Container 생성: POST `/me/media`
3. Media Container ID 발급
4. Media Publish: POST `/me/media_publish`
5. Instagram Post ID 반환
6. DB에 포스팅 기록 저장

#### 구현 상세

**API Route**: `app/api/sns/instagram/post/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { decrypt } from '@/lib/crypto/encryption';

interface InstagramPostRequest {
  contentId: string;
  caption: string;
  imageUrl?: string; // 공개 URL
}

/**
 * Instagram 자동 포스팅
 * POST /api/sns/instagram/post
 */
export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: InstagramPostRequest = await request.json();
  const { contentId, caption, imageUrl } = body;

  try {
    // 1. Instagram 계정 정보 조회
    const { data: account } = await supabase
      .from('sns_accounts')
      .select('*')
      .eq('user_id', user.id)
      .eq('platform', 'instagram')
      .eq('is_active', true)
      .single();

    if (!account) {
      return NextResponse.json(
        { error: 'Instagram account not connected' },
        { status: 400 }
      );
    }

    const accessToken = decrypt(account.access_token);
    const igUserId = account.account_id;

    // 2. 포스팅 로그 생성 (pending 상태)
    const { data: log } = await supabase
      .from('posting_logs')
      .insert({
        user_id: user.id,
        content_id: contentId,
        sns_account_id: account.id,
        platform: 'instagram',
        status: 'pending'
      })
      .select()
      .single();

    let mediaContainerId: string | null = null;
    let postId: string | null = null;

    // 3. 이미지가 있는 경우: Media Container 생성
    if (imageUrl) {
      const containerResponse = await fetch(
        `https://graph.instagram.com/v21.0/${igUserId}/media`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imageUrl,
            caption: caption,
            access_token: accessToken
          })
        }
      );

      if (!containerResponse.ok) {
        const error = await containerResponse.json();
        throw new Error(error.error?.message || 'Failed to create media container');
      }

      const containerData = await containerResponse.json();
      mediaContainerId = containerData.id;
    }

    // 4. Media Publish
    const publishEndpoint = imageUrl
      ? `https://graph.instagram.com/v21.0/${igUserId}/media_publish`
      : `https://graph.instagram.com/v21.0/${igUserId}/media`;

    const publishBody = imageUrl
      ? { creation_id: mediaContainerId, access_token: accessToken }
      : { caption: caption, access_token: accessToken };

    const publishResponse = await fetch(publishEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(publishBody)
    });

    if (!publishResponse.ok) {
      const error = await publishResponse.json();
      throw new Error(error.error?.message || 'Failed to publish post');
    }

    const publishData = await publishResponse.json();
    postId = publishData.id;

    // 5. 포스팅 로그 업데이트 (success)
    await supabase
      .from('posting_logs')
      .update({
        status: 'success',
        platform_post_id: postId,
        posted_at: new Date().toISOString()
      })
      .eq('id', log.id);

    return NextResponse.json({
      success: true,
      postId: postId,
      platform: 'instagram'
    });

  } catch (error) {
    console.error('Instagram posting error:', error);

    // 포스팅 로그 업데이트 (failed)
    await supabase
      .from('posting_logs')
      .update({
        status: 'failed',
        error_message: error instanceof Error ? error.message : 'Unknown error'
      })
      .eq('content_id', contentId)
      .eq('platform', 'instagram')
      .eq('status', 'pending');

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Posting failed' },
      { status: 500 }
    );
  }
}
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/api/sns/instagram/post.test.ts`

```typescript
import { POST as instagramPost } from '@/app/api/sns/instagram/post/route';

describe('Instagram Posting API', () => {
  it('should post text-only content successfully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'instagram_post_123' })
    });

    const request = new Request('http://localhost:3000/api/sns/instagram/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        caption: 'Test post caption'
      })
    });

    const response = await instagramPost(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.postId).toBe('instagram_post_123');
  });

  it('should post image with caption successfully', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ // Media Container
        ok: true,
        json: async () => ({ id: 'container_123' })
      })
      .mockResolvedValueOnce({ // Publish
        ok: true,
        json: async () => ({ id: 'post_123' })
      });

    const request = new Request('http://localhost:3000/api/sns/instagram/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        caption: 'Test caption',
        imageUrl: 'https://example.com/image.jpg'
      })
    });

    const response = await instagramPost(request as any);
    expect(response.status).toBe(200);
  });

  it('should handle Instagram API errors', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: { message: 'Invalid access token' }
      })
    });

    const request = new Request('http://localhost:3000/api/sns/instagram/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        caption: 'Test'
      })
    });

    const response = await instagramPost(request as any);
    expect(response.status).toBe(500);
  });

  it('should log posting attempt in database', async () => {
    // Mock Supabase insert
    const mockSupabase = {
      from: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockResolvedValue({ data: { id: 'log_123' } })
    };

    // Test that posting_logs table is updated
  });
});
```

#### API 명세

**Request**
```typescript
POST /api/sns/instagram/post
Content-Type: application/json

{
  "contentId": "uuid",
  "caption": "포스트 캡션 텍스트",
  "imageUrl": "https://example.com/image.jpg" // Optional
}
```

**Response (Success)**
```json
{
  "success": true,
  "postId": "instagram_post_id_12345",
  "platform": "instagram"
}
```

**Response (Error)**
```json
{
  "error": "Error message"
}
```

#### 에러 핸들링
- `401 Unauthorized`: 사용자 인증 실패
- `400 Bad Request`: Instagram 계정 미연동
- `500 Internal Server Error`: Instagram API 호출 실패
- Rate Limit 에러 시 재시도 로직 (Exponential Backoff)

#### 완료 조건 (DoD)
- [ ] Instagram 포스팅 API 구현 완료
- [ ] 이미지 업로드 지원
- [ ] 포스팅 로그 DB 저장
- [ ] 에러 핸들링 구현
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-007: Twitter/X 자동 포스팅 API 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 8
**담당**: Backend Developer

#### 상세 설명
Twitter API v2를 사용하여 텍스트 및 미디어를 Twitter/X에 자동으로 포스팅하는 API를 개발합니다.

#### 기술 요구사항
- Twitter API v2
- 텍스트 트윗 (최대 280자)
- 미디어 업로드 지원 (v1.1 API 사용)
- Token 만료 시 자동 갱신

#### 구현 상세

**API Route**: `app/api/sns/twitter/post/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { decrypt } from '@/lib/crypto/encryption';
import { refreshTwitterToken } from '@/lib/services/twitter-token-refresh';

interface TwitterPostRequest {
  contentId: string;
  text: string;
  mediaUrls?: string[]; // 최대 4개
}

/**
 * Twitter 자동 포스팅
 * POST /api/sns/twitter/post
 */
export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: TwitterPostRequest = await request.json();
  const { contentId, text, mediaUrls } = body;

  // 텍스트 길이 검증
  if (text.length > 280) {
    return NextResponse.json(
      { error: 'Tweet text exceeds 280 characters' },
      { status: 400 }
    );
  }

  try {
    // 1. Twitter 계정 정보 조회
    const { data: account } = await supabase
      .from('sns_accounts')
      .select('*')
      .eq('user_id', user.id)
      .eq('platform', 'twitter')
      .eq('is_active', true)
      .single();

    if (!account) {
      return NextResponse.json(
        { error: 'Twitter account not connected' },
        { status: 400 }
      );
    }

    // 2. Token 만료 확인 및 갱신
    const expiresAt = new Date(account.expires_at);
    if (expiresAt < new Date()) {
      await refreshTwitterToken(account.id);

      // 갱신된 계정 정보 재조회
      const { data: refreshedAccount } = await supabase
        .from('sns_accounts')
        .select('*')
        .eq('id', account.id)
        .single();

      account.access_token = refreshedAccount.access_token;
    }

    const accessToken = decrypt(account.access_token);

    // 3. 포스팅 로그 생성
    const { data: log } = await supabase
      .from('posting_logs')
      .insert({
        user_id: user.id,
        content_id: contentId,
        sns_account_id: account.id,
        platform: 'twitter',
        status: 'pending'
      })
      .select()
      .single();

    let mediaIds: string[] = [];

    // 4. 미디어 업로드 (선택사항)
    if (mediaUrls && mediaUrls.length > 0) {
      for (const url of mediaUrls.slice(0, 4)) {
        // 미디어 다운로드
        const imageResponse = await fetch(url);
        const imageBuffer = await imageResponse.arrayBuffer();
        const base64Image = Buffer.from(imageBuffer).toString('base64');

        // Twitter v1.1 Media Upload API
        const uploadResponse = await fetch('https://upload.twitter.com/1.1/media/upload.json', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            media_data: base64Image
          })
        });

        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          mediaIds.push(uploadData.media_id_string);
        }
      }
    }

    // 5. 트윗 생성
    const tweetPayload: any = { text };
    if (mediaIds.length > 0) {
      tweetPayload.media = { media_ids: mediaIds };
    }

    const tweetResponse = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(tweetPayload)
    });

    if (!tweetResponse.ok) {
      const error = await tweetResponse.json();
      throw new Error(error.detail || 'Failed to post tweet');
    }

    const tweetData = await tweetResponse.json();
    const tweetId = tweetData.data.id;

    // 6. 포스팅 로그 업데이트
    await supabase
      .from('posting_logs')
      .update({
        status: 'success',
        platform_post_id: tweetId,
        posted_at: new Date().toISOString()
      })
      .eq('id', log.id);

    return NextResponse.json({
      success: true,
      postId: tweetId,
      platform: 'twitter'
    });

  } catch (error) {
    console.error('Twitter posting error:', error);

    await supabase
      .from('posting_logs')
      .update({
        status: 'failed',
        error_message: error instanceof Error ? error.message : 'Unknown error'
      })
      .eq('content_id', contentId)
      .eq('platform', 'twitter')
      .eq('status', 'pending');

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Posting failed' },
      { status: 500 }
    );
  }
}
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/api/sns/twitter/post.test.ts`

```typescript
import { POST as twitterPost } from '@/app/api/sns/twitter/post/route';

describe('Twitter Posting API', () => {
  it('should post text-only tweet successfully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { id: 'tweet_123' } })
    });

    const request = new Request('http://localhost:3000/api/sns/twitter/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        text: 'Test tweet'
      })
    });

    const response = await twitterPost(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });

  it('should reject tweet exceeding 280 characters', async () => {
    const longText = 'a'.repeat(281);

    const request = new Request('http://localhost:3000/api/sns/twitter/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        text: longText
      })
    });

    const response = await twitterPost(request as any);
    expect(response.status).toBe(400);
  });

  it('should upload media and post tweet', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ // Image download
        arrayBuffer: async () => new ArrayBuffer(8)
      })
      .mockResolvedValueOnce({ // Media upload
        ok: true,
        json: async () => ({ media_id_string: 'media_123' })
      })
      .mockResolvedValueOnce({ // Tweet creation
        ok: true,
        json: async () => ({ data: { id: 'tweet_456' } })
      });

    const request = new Request('http://localhost:3000/api/sns/twitter/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        text: 'Test with media',
        mediaUrls: ['https://example.com/image.jpg']
      })
    });

    const response = await twitterPost(request as any);
    expect(response.status).toBe(200);
  });

  it('should refresh token if expired', async () => {
    // Test token refresh logic
  });
});
```

#### 완료 조건 (DoD)
- [ ] Twitter 포스팅 API 구현 완료
- [ ] 미디어 업로드 지원
- [ ] 280자 제한 검증
- [ ] Token 자동 갱신 구현
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-008: LinkedIn 자동 포스팅 API 개발

**우선순위**: P1 (High)
**스토리 포인트**: 6
**담당**: Backend Developer

#### 상세 설명
LinkedIn API를 사용하여 텍스트 및 이미지를 LinkedIn에 자동으로 포스팅하는 API를 개발합니다.

#### 기술 요구사항
- LinkedIn Share API
- 텍스트 포스트 지원
- 이미지 업로드 지원 (Image Upload API)

#### 구현 상세

**API Route**: `app/api/sns/linkedin/post/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { decrypt } from '@/lib/crypto/encryption';

interface LinkedInPostRequest {
  contentId: string;
  text: string;
  imageUrl?: string;
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: LinkedInPostRequest = await request.json();
  const { contentId, text, imageUrl } = body;

  try {
    const { data: account } = await supabase
      .from('sns_accounts')
      .select('*')
      .eq('user_id', user.id)
      .eq('platform', 'linkedin')
      .eq('is_active', true)
      .single();

    if (!account) {
      return NextResponse.json(
        { error: 'LinkedIn account not connected' },
        { status: 400 }
      );
    }

    const accessToken = decrypt(account.access_token);
    const personUrn = `urn:li:person:${account.account_id}`;

    // 포스팅 로그 생성
    const { data: log } = await supabase
      .from('posting_logs')
      .insert({
        user_id: user.id,
        content_id: contentId,
        sns_account_id: account.id,
        platform: 'linkedin',
        status: 'pending'
      })
      .select()
      .single();

    // LinkedIn Share API
    const sharePayload: any = {
      author: personUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: text
          },
          shareMediaCategory: imageUrl ? 'IMAGE' : 'NONE'
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    };

    // 이미지가 있는 경우 업로드
    if (imageUrl) {
      // 이미지 업로드 로직 (LinkedIn Image Upload API)
      // 생략 - 복잡한 멀티파트 업로드 필요
    }

    const shareResponse = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify(sharePayload)
    });

    if (!shareResponse.ok) {
      const error = await shareResponse.json();
      throw new Error(error.message || 'Failed to post on LinkedIn');
    }

    const shareData = await shareResponse.json();
    const postId = shareData.id;

    await supabase
      .from('posting_logs')
      .update({
        status: 'success',
        platform_post_id: postId,
        posted_at: new Date().toISOString()
      })
      .eq('id', log.id);

    return NextResponse.json({
      success: true,
      postId: postId,
      platform: 'linkedin'
    });

  } catch (error) {
    console.error('LinkedIn posting error:', error);

    await supabase
      .from('posting_logs')
      .update({
        status: 'failed',
        error_message: error instanceof Error ? error.message : 'Unknown error'
      })
      .eq('content_id', contentId)
      .eq('platform', 'linkedin')
      .eq('status', 'pending');

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Posting failed' },
      { status: 500 }
    );
  }
}
```

#### TDD 테스트 케이스

```typescript
describe('LinkedIn Posting API', () => {
  it('should post text content successfully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'linkedin_post_123' })
    });

    const request = new Request('http://localhost:3000/api/sns/linkedin/post', {
      method: 'POST',
      body: JSON.stringify({
        contentId: 'content_123',
        text: 'Test LinkedIn post'
      })
    });

    const response = await POST(request as any);
    expect(response.status).toBe(200);
  });
});
```

#### 완료 조건 (DoD)
- [ ] LinkedIn 포스팅 API 구현 완료
- [ ] 텍스트 포스트 지원
- [ ] 포스팅 로그 저장
- [ ] 유닛 테스트 3개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-009: SNS 계정 연동 관리 UI 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 5
**담당**: Frontend Developer

#### 상세 설명
사용자가 SNS 계정을 연동하고 관리할 수 있는 UI를 개발합니다.

#### 기술 요구사항
- Next.js 15 App Router
- React Server Components
- Supabase 실시간 데이터
- 연동 상태 표시 (연동됨, 연결 안 됨, 연동 불가)

#### 구현 상세

**페이지**: `app/settings/sns/page.tsx`

```typescript
import { createClient } from '@/lib/supabase/server';
import { SnsAccountCard } from '@/components/sns/SnsAccountCard';

export default async function SnsSettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 연동된 SNS 계정 조회
  const { data: accounts } = await supabase
    .from('sns_accounts')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true);

  const platforms = [
    { id: 'instagram', name: 'Instagram', canConnect: true },
    { id: 'twitter', name: 'Twitter / X', canConnect: true },
    { id: 'linkedin', name: 'LinkedIn', canConnect: true },
    { id: 'blog', name: '블로그', canConnect: false }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">SNS 계정 연동</h1>
      <p className="text-gray-600 mb-8">
        연동하면 원클릭으로 포스팅할 수 있습니다
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {platforms.map(platform => {
          const account = accounts?.find(a => a.platform === platform.id);

          return (
            <SnsAccountCard
              key={platform.id}
              platform={platform}
              account={account}
            />
          );
        })}
      </div>
    </div>
  );
}
```

**컴포넌트**: `components/sns/SnsAccountCard.tsx`

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface SnsAccountCardProps {
  platform: {
    id: string;
    name: string;
    canConnect: boolean;
  };
  account?: {
    account_name: string;
    is_active: boolean;
  };
}

export function SnsAccountCard({ platform, account }: SnsAccountCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    // OAuth 플로우 시작
    window.location.href = `/api/auth/${platform.id}`;
  };

  const handleDisconnect = async () => {
    if (!confirm(`${platform.name} 연동을 해제하시겠습니까?`)) {
      return;
    }

    setIsLoading(true);

    await fetch(`/api/sns/${platform.id}/disconnect`, {
      method: 'POST'
    });

    window.location.reload();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{platform.name}</CardTitle>
      </CardHeader>
      <CardContent>
        {!platform.canConnect ? (
          <>
            <p className="text-sm text-gray-600 mb-3">연동 불가 (수동 복사)</p>
            <Button disabled variant="secondary">
              해당 없음
            </Button>
          </>
        ) : account ? (
          <>
            <p className="text-sm text-green-600 mb-1">연동됨</p>
            <p className="text-sm text-gray-600 mb-3">{account.account_name}</p>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDisconnect}
              disabled={isLoading}
            >
              연동 해제
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-3">연결 안 됨</p>
            <Button
              onClick={handleConnect}
              disabled={isLoading}
            >
              {isLoading ? '연동 중...' : '연동하기'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
```

#### TDD 테스트 케이스

**테스트 파일**: `__tests__/components/SnsAccountCard.test.tsx`

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { SnsAccountCard } from '@/components/sns/SnsAccountCard';

describe('SnsAccountCard', () => {
  it('should display connect button for unconnected account', () => {
    const platform = { id: 'instagram', name: 'Instagram', canConnect: true };

    render(<SnsAccountCard platform={platform} />);

    expect(screen.getByText('연결 안 됨')).toBeInTheDocument();
    expect(screen.getByText('연동하기')).toBeInTheDocument();
  });

  it('should display connected status with account name', () => {
    const platform = { id: 'twitter', name: 'Twitter', canConnect: true };
    const account = { account_name: '@testuser', is_active: true };

    render(<SnsAccountCard platform={platform} account={account} />);

    expect(screen.getByText('연동됨')).toBeInTheDocument();
    expect(screen.getByText('@testuser')).toBeInTheDocument();
    expect(screen.getByText('연동 해제')).toBeInTheDocument();
  });

  it('should disable connect button for unsupported platforms', () => {
    const platform = { id: 'blog', name: '블로그', canConnect: false };

    render(<SnsAccountCard platform={platform} />);

    expect(screen.getByText('연동 불가 (수동 복사)')).toBeInTheDocument();
    expect(screen.getByText('해당 없음')).toBeDisabled();
  });

  it('should redirect to OAuth URL when connect button clicked', () => {
    delete window.location;
    window.location = { href: '' } as any;

    const platform = { id: 'instagram', name: 'Instagram', canConnect: true };

    render(<SnsAccountCard platform={platform} />);

    fireEvent.click(screen.getByText('연동하기'));

    expect(window.location.href).toBe('/api/auth/instagram');
  });
});
```

#### 완료 조건 (DoD)
- [ ] SNS 계정 연동 페이지 구현
- [ ] 연동/연동해제 UI 구현
- [ ] 실시간 연동 상태 반영
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 반응형 디자인 적용
- [ ] 코드 리뷰 승인

---

### TASK-006-010: 포스팅 승인 프로세스 UI 개발

**우선순위**: P0 (Critical)
**스토리 포인트**: 8
**담당**: Frontend Developer

#### 상세 설명
사용자가 생성된 콘텐츠를 미리보기하고, 수정하고, 최종 승인하여 SNS에 포스팅하는 UI를 개발합니다.

#### 기술 요구사항
- 콘텐츠 미리보기 (플랫폼별)
- 수정 기능 (텍스트 편집)
- 전체 승인 및 포스팅 버튼
- 포스팅 진행 상태 표시

#### 구현 상세

**컴포넌트**: `components/posting/ApprovalFlow.tsx`

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

interface Content {
  id: string;
  platform: string;
  text: string;
  imageUrl?: string;
}

interface ApprovalFlowProps {
  contents: Content[];
  onApprove: (selectedPlatforms: string[]) => Promise<void>;
}

export function ApprovalFlow({ contents, onApprove }: ApprovalFlowProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    contents.map(c => c.platform)
  );
  const [isPosting, setIsPosting] = useState(false);

  const handleApproveAll = () => {
    setIsConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setIsPosting(true);

    try {
      await onApprove(selectedPlatforms);
      setIsConfirmOpen(false);
    } catch (error) {
      alert('포스팅 중 오류가 발생했습니다.');
    } finally {
      setIsPosting(false);
    }
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  return (
    <div>
      <div className="space-y-4 mb-6">
        {contents.map(content => (
          <ContentPreview
            key={content.id}
            content={content}
            isSelected={selectedPlatforms.includes(content.platform)}
            onToggle={() => togglePlatform(content.platform)}
          />
        ))}
      </div>

      <Button
        size="lg"
        className="w-full"
        onClick={handleApproveAll}
        disabled={selectedPlatforms.length === 0}
      >
        전체 승인 및 포스팅 ({selectedPlatforms.length}개)
      </Button>

      {/* 확인 다이얼로그 */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>포스팅 확인</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <p>다음 플랫폼에 글이 업로드됩니다:</p>

            <ul className="space-y-1">
              {selectedPlatforms.map(platform => (
                <li key={platform} className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>{getPlatformName(platform)}</span>
                  {!canAutoPost(platform) && (
                    <span className="text-sm text-gray-500">- 수동 복사 필요</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsConfirmOpen(false)}
              disabled={isPosting}
            >
              취소
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isPosting}
            >
              {isPosting ? '포스팅 중...' : '확인 및 포스팅'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ContentPreview({ content, isSelected, onToggle }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggle}
        />

        <div className="flex-1">
          <div className="font-medium mb-2">{getPlatformName(content.platform)}</div>
          <div className="text-sm text-gray-700 whitespace-pre-wrap">
            {content.text}
          </div>
          {content.imageUrl && (
            <img
              src={content.imageUrl}
              alt="Preview"
              className="mt-3 max-w-xs rounded"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function getPlatformName(platform: string): string {
  const names = {
    instagram: 'Instagram',
    twitter: 'Twitter / X',
    linkedin: 'LinkedIn',
    blog: '블로그'
  };
  return names[platform] || platform;
}

function canAutoPost(platform: string): boolean {
  return ['instagram', 'twitter', 'linkedin'].includes(platform);
}
```

**페이지**: `app/content/[id]/approve/page.tsx`

```typescript
import { createClient } from '@/lib/supabase/server';
import { ApprovalFlow } from '@/components/posting/ApprovalFlow';
import { redirect } from 'next/navigation';

export default async function ApprovalPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 콘텐츠 조회
  const { data: content } = await supabase
    .from('generated_contents')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!content) {
    notFound();
  }

  // 플랫폼별 콘텐츠 준비
  const contents = [
    { id: `${content.id}-instagram`, platform: 'instagram', text: content.text },
    { id: `${content.id}-twitter`, platform: 'twitter', text: content.text },
    { id: `${content.id}-linkedin`, platform: 'linkedin', text: content.text }
  ];

  const handleApprove = async (selectedPlatforms: string[]) => {
    'use server';

    // 각 플랫폼에 포스팅
    for (const platform of selectedPlatforms) {
      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/sns/${platform}/post`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: content.id,
          text: content.text,
          imageUrl: content.image_url
        })
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">포스팅 승인</h1>

      <ApprovalFlow
        contents={contents}
        onApprove={handleApprove}
      />
    </div>
  );
}
```

#### TDD 테스트 케이스

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ApprovalFlow } from '@/components/posting/ApprovalFlow';

describe('ApprovalFlow', () => {
  const mockContents = [
    { id: '1', platform: 'instagram', text: 'Test post' },
    { id: '2', platform: 'twitter', text: 'Test tweet' }
  ];

  it('should display all content previews', () => {
    render(<ApprovalFlow contents={mockContents} onApprove={jest.fn()} />);

    expect(screen.getByText('Instagram')).toBeInTheDocument();
    expect(screen.getByText('Twitter / X')).toBeInTheDocument();
  });

  it('should open confirmation dialog on approve button click', () => {
    render(<ApprovalFlow contents={mockContents} onApprove={jest.fn()} />);

    fireEvent.click(screen.getByText(/전체 승인 및 포스팅/));

    expect(screen.getByText('포스팅 확인')).toBeInTheDocument();
  });

  it('should allow deselecting platforms', () => {
    render(<ApprovalFlow contents={mockContents} onApprove={jest.fn()} />);

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]); // Deselect Instagram

    expect(screen.getByText(/전체 승인 및 포스팅 \(1개\)/)).toBeInTheDocument();
  });

  it('should call onApprove with selected platforms', async () => {
    const mockOnApprove = jest.fn().mockResolvedValue(undefined);

    render(<ApprovalFlow contents={mockContents} onApprove={mockOnApprove} />);

    fireEvent.click(screen.getByText(/전체 승인 및 포스팅/));
    fireEvent.click(screen.getByText('확인 및 포스팅'));

    await waitFor(() => {
      expect(mockOnApprove).toHaveBeenCalledWith(['instagram', 'twitter']);
    });
  });
});
```

#### 완료 조건 (DoD)
- [ ] 승인 프로세스 UI 구현
- [ ] 플랫폼별 콘텐츠 미리보기
- [ ] 전체 승인 및 포스팅 기능
- [ ] 포스팅 진행 상태 표시
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-011: SNS 연동 해제 API 개발

**우선순위**: P1 (High)
**스토리 포인트**: 3
**담당**: Backend Developer

#### 상세 설명
사용자가 연동된 SNS 계정을 해제할 수 있는 API를 개발합니다.

#### 구현 상세

**API Route**: `app/api/sns/[platform]/disconnect/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { platform: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { platform } = params;

  try {
    // is_active를 false로 업데이트 (소프트 삭제)
    const { error } = await supabase
      .from('sns_accounts')
      .update({ is_active: false })
      .eq('user_id', user.id)
      .eq('platform', platform);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Disconnect error:', error);
    return NextResponse.json(
      { error: 'Failed to disconnect account' },
      { status: 500 }
    );
  }
}
```

#### TDD 테스트 케이스

```typescript
describe('SNS Disconnect API', () => {
  it('should soft delete sns account', async () => {
    const request = new Request(
      'http://localhost:3000/api/sns/instagram/disconnect',
      { method: 'POST' }
    );

    const response = await POST(request as any, { params: { platform: 'instagram' } });
    expect(response.status).toBe(200);
  });
});
```

#### 완료 조건 (DoD)
- [ ] 연동 해제 API 구현
- [ ] 소프트 삭제 (is_active = false)
- [ ] 유닛 테스트 2개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-012: 포스팅 실패 에러 처리 및 재시도 로직

**우선순위**: P1 (High)
**스토리 포인트**: 5
**담당**: Backend Developer

#### 상세 설명
SNS 포스팅 실패 시 에러를 처리하고, 재시도 로직을 구현합니다.

#### 기술 요구사항
- Exponential Backoff 재시도 (최대 3회)
- Rate Limit 에러 감지
- 실패 이유 로깅
- 사용자에게 실패 알림

#### 구현 상세

**유틸리티**: `lib/utils/retry.ts`

```typescript
interface RetryOptions {
  maxRetries: number;
  baseDelay: number; // ms
  maxDelay: number; // ms
}

/**
 * Exponential Backoff를 사용한 재시도 로직
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000
  }
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Rate Limit 에러인 경우 더 긴 지연
      const isRateLimit = error.message?.includes('rate limit');

      if (attempt < options.maxRetries) {
        const delay = Math.min(
          options.baseDelay * Math.pow(2, attempt),
          options.maxDelay
        );

        const actualDelay = isRateLimit ? delay * 2 : delay;

        console.log(`Retry attempt ${attempt + 1} after ${actualDelay}ms`);
        await new Promise(resolve => setTimeout(resolve, actualDelay));
      }
    }
  }

  throw lastError;
}
```

**에러 핸들러**: `lib/services/posting-error-handler.ts`

```typescript
import { createClient } from '@/lib/supabase/server';

export async function handlePostingError(
  error: Error,
  context: {
    userId: string;
    contentId: string;
    platform: string;
  }
) {
  const supabase = createClient();

  // 에러 분류
  const errorType = classifyError(error);

  // 포스팅 로그 업데이트
  await supabase
    .from('posting_logs')
    .update({
      status: 'failed',
      error_message: `[${errorType}] ${error.message}`
    })
    .eq('user_id', context.userId)
    .eq('content_id', context.contentId)
    .eq('platform', context.platform)
    .eq('status', 'pending');

  // 사용자 알림 (선택사항)
  // await sendNotification(context.userId, {
  //   title: '포스팅 실패',
  //   message: `${context.platform} 포스팅에 실패했습니다.`
  // });
}

function classifyError(error: Error): string {
  const message = error.message.toLowerCase();

  if (message.includes('rate limit')) return 'RATE_LIMIT';
  if (message.includes('invalid token')) return 'INVALID_TOKEN';
  if (message.includes('unauthorized')) return 'UNAUTHORIZED';
  if (message.includes('network')) return 'NETWORK_ERROR';

  return 'UNKNOWN';
}
```

#### TDD 테스트 케이스

```typescript
import { retryWithBackoff } from '@/lib/utils/retry';

describe('Retry Logic', () => {
  it('should succeed on first attempt', async () => {
    const fn = jest.fn().mockResolvedValue('success');

    const result = await retryWithBackoff(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and succeed', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('Fail 1'))
      .mockRejectedValueOnce(new Error('Fail 2'))
      .mockResolvedValue('success');

    const result = await retryWithBackoff(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should throw error after max retries', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('Always fail'));

    await expect(retryWithBackoff(fn, { maxRetries: 2 }))
      .rejects.toThrow('Always fail');

    expect(fn).toHaveBeenCalledTimes(3); // 초기 + 2회 재시도
  });

  it('should use longer delay for rate limit errors', async () => {
    jest.useFakeTimers();

    const fn = jest.fn().mockRejectedValue(new Error('rate limit exceeded'));

    const promise = retryWithBackoff(fn, { maxRetries: 1, baseDelay: 1000 });

    // 첫 시도 실패 후 2000ms 대기 (rate limit이므로 2배)
    await jest.advanceTimersByTimeAsync(2000);

    jest.useRealTimers();
  });
});
```

#### 완료 조건 (DoD)
- [ ] Exponential Backoff 재시도 로직 구현
- [ ] Rate Limit 에러 감지 및 처리
- [ ] 에러 분류 및 로깅
- [ ] 유닛 테스트 4개 이상 작성 및 통과
- [ ] 코드 리뷰 승인

---

### TASK-006-013: 포스팅 성공 결과 화면 UI 개발

**우선순위**: P2 (Medium)
**스토리 포인트**: 3
**담당**: Frontend Developer

#### 상세 설명
포스팅 성공 후 결과를 표시하는 화면을 개발합니다.

#### 구현 상세

**페이지**: `app/content/[id]/result/page.tsx`

```typescript
import { createClient } from '@/lib/supabase/server';
import { PostingResult } from '@/components/posting/PostingResult';

export default async function ResultPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  // 포스팅 로그 조회
  const { data: logs } = await supabase
    .from('posting_logs')
    .select('*, sns_accounts(*)')
    .eq('content_id', params.id)
    .order('created_at', { ascending: false });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">포스팅 결과</h1>

      <PostingResult logs={logs} />
    </div>
  );
}
```

**컴포넌트**: `components/posting/PostingResult.tsx`

```typescript
'use client';

export function PostingResult({ logs }) {
  const successLogs = logs.filter(log => log.status === 'success');
  const failedLogs = logs.filter(log => log.status === 'failed');

  return (
    <div className="space-y-6">
      {successLogs.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-green-800 mb-3">
            포스팅 성공 ({successLogs.length}개)
          </h2>

          <ul className="space-y-2">
            {successLogs.map(log => (
              <li key={log.id} className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <span>{log.sns_accounts.account_name}</span>
                <a
                  href={getPlatformUrl(log.platform, log.platform_post_id)}
                  target="_blank"
                  className="text-blue-600 hover:underline text-sm"
                >
                  포스트 보기
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {failedLogs.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-3">
            포스팅 실패 ({failedLogs.length}개)
          </h2>

          <ul className="space-y-2">
            {failedLogs.map(log => (
              <li key={log.id}>
                <div className="flex items-center gap-2">
                  <span className="text-red-600">✗</span>
                  <span>{log.sns_accounts.account_name}</span>
                </div>
                <p className="text-sm text-red-600 ml-6">{log.error_message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function getPlatformUrl(platform: string, postId: string): string {
  const urls = {
    instagram: `https://www.instagram.com/p/${postId}/`,
    twitter: `https://twitter.com/i/web/status/${postId}`,
    linkedin: `https://www.linkedin.com/feed/update/${postId}/`
  };
  return urls[platform] || '#';
}
```

#### 완료 조건 (DoD)
- [ ] 포스팅 결과 화면 구현
- [ ] 성공/실패 구분 표시
- [ ] 플랫폼 링크 제공
- [ ] 코드 리뷰 승인

---

## 테스트 전략

### 단위 테스트 (Unit Tests)
- 각 API Route 함수별 테스트
- 암호화/복호화 유틸리티 테스트
- OAuth 플로우 검증
- 재시도 로직 테스트

### 통합 테스트 (Integration Tests)
- OAuth 플로우 End-to-End 테스트
- 포스팅 API End-to-End 테스트
- DB 트랜잭션 테스트

### E2E 테스트
- 사용자 시나리오: SNS 계정 연동 → 콘텐츠 생성 → 승인 → 포스팅
- Playwright를 사용한 UI 자동화 테스트

## 보안 고려사항

1. **Access Token 암호화**: AES-256-GCM으로 암호화하여 DB 저장
2. **CSRF 방지**: OAuth State parameter 사용
3. **PKCE**: Twitter OAuth에서 Code Verifier/Challenge 사용
4. **환경변수 관리**: API 키 및 암호화 키는 환경변수로 관리
5. **RLS (Row Level Security)**: Supabase RLS로 사용자 데이터 격리
6. **Rate Limiting**: API Route에 Rate Limit 적용 (추후 구현)

## 배포 체크리스트

- [ ] 모든 환경변수 설정 (Production)
- [ ] SNS Developer Apps 등록 (Instagram, Twitter, LinkedIn)
- [ ] Callback URLs 등록
- [ ] 데이터베이스 마이그레이션 실행
- [ ] 암호화 키 생성 및 안전하게 저장
- [ ] E2E 테스트 통과
- [ ] 보안 감사 (Security Audit)

## 성공 지표

- SNS 계정 연동률 > 70%
- 자동 포스팅 성공률 > 95%
- 평균 포스팅 소요 시간 < 5초
- 사용자 만족도 > 4.5/5.0

---

**Epic 완료 조건**:
- [ ] 모든 티켓 완료
- [ ] 단위 테스트 커버리지 > 80%
- [ ] 통합 테스트 통과
- [ ] E2E 테스트 통과
- [ ] 보안 리뷰 승인
- [ ] 프로덕션 배포 완료
