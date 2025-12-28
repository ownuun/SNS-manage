# EPIC-007: 인프라 & 배포

## 개요

- **Epic ID**: EPIC-007
- **Epic Title**: 인프라 & 배포
- **Epic Weight**: 5%
- **Epic Description**: Vercel 배포, Supabase 설정, 환경 변수 관리, CI/CD

## 기술 스택

### Infrastructure & Deployment
- Hosting: Vercel (무료 tier: 100GB 대역폭)
- CDN: Vercel Edge Network
- File Storage: Supabase Storage (무료 tier: 1GB)
- Environment Variables: Vercel Environment Variables
- CI/CD: Vercel 자동 배포 (GitHub 연동)

### 배포 구조
- Development: localhost:3000 (로컬 개발)
- Staging: pr-123.vercel.app (PR 테스트, Vercel 자동 생성)
- Production: creator-ai.com (실서비스, Git push to main → Vercel 자동 배포)

### Frontend 배포 (Next.js → Vercel)
1. GitHub에 코드 push
2. Vercel이 자동으로:
   - Next.js 빌드
   - Edge Network에 배포
   - 전 세계 CDN으로 배포

### CI/CD Pipeline
1. Trigger: git push to main 브랜치
2. Install: pnpm install (의존성 설치)
3. Test: pnpm test (Jest 단위 테스트 실행)
4. Build: next build (프로덕션 빌드)
5. Deploy: Vercel Edge Network에 배포
6. Smoke Test: /api/health 엔드포인트 확인
7. Notify: Slack 알림 (성공/실패)

### Environment Variables 관리
- Production: NEXT_PUBLIC_SUPABASE_URL, OPENAI_API_KEY 등
- Staging: 별도 환경 변수 (PR Preview)

### Domain 및 SSL
- 도메인: Vercel에서 자동 SSL (Let's Encrypt)
- Custom Domain: creator-ai.com → Vercel DNS 연결
- HTTPS: 자동 활성화 (무료)

---

## 티켓 목록

### TICKET-007-001: Vercel 프로젝트 초기 설정

**Description**:
Vercel 프로젝트를 생성하고 GitHub 저장소를 연결하여 자동 배포 파이프라인의 기반을 구축합니다.

**Acceptance Criteria**:
- [ ] Vercel 계정 생성 및 로그인 완료
- [ ] GitHub 저장소 연동 완료
- [ ] Next.js 프로젝트 자동 감지 및 빌드 설정 완료
- [ ] Vercel 대시보드에서 프로젝트 확인 가능
- [ ] main 브랜치 push 시 자동 배포 확인
- [ ] Preview 배포 URL 생성 확인 (PR별)

**Implementation Guide**:

1. **Vercel 프로젝트 생성**
   ```bash
   # Vercel CLI 설치
   npm i -g vercel

   # Vercel 로그인
   vercel login

   # 프로젝트 초기화
   vercel
   # ✔ Set up and deploy "~/project"? [Y/n] Y
   # ✔ Which scope do you want to deploy to? Your Vercel Account
   # ✔ Link to existing project? [y/N] N
   # ✔ What's your project's name? creator-ai
   # ✔ In which directory is your code located? ./
   ```

2. **GitHub 연동 설정**
   - Vercel Dashboard → Add New Project
   - Import Git Repository 선택
   - GitHub 권한 승인
   - 저장소 선택 (creator-ai)
   - Framework Preset: Next.js (자동 감지)
   - Root Directory: ./
   - Build Command: `next build` (기본값)
   - Output Directory: `.next` (기본값)
   - Install Command: `pnpm install`

3. **프로젝트 설정 파일 (vercel.json)**
   ```json
   {
     "buildCommand": "pnpm build",
     "devCommand": "pnpm dev",
     "installCommand": "pnpm install",
     "framework": "nextjs",
     "regions": ["icn1"],
     "git": {
       "deploymentEnabled": {
         "main": true
       }
     }
   }
   ```

**Validation Steps**:
```bash
# 1. Vercel CLI로 프로젝트 확인
vercel ls

# 2. 현재 프로젝트 상태 확인
vercel inspect

# 3. 로컬 프로덕션 빌드 테스트
vercel build

# 4. 배포 로그 확인
vercel logs

# 5. GitHub Actions 트리거 확인
git commit --allow-empty -m "Test Vercel deployment"
git push origin main
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `Error: No framework detected` | package.json 없음 | `npm init -y` 실행 후 Next.js 설치 |
| `Build failed: pnpm not found` | pnpm 미설치 | Vercel Dashboard → Settings → General → Install Command를 `npm install -g pnpm && pnpm install`로 변경 |
| `Error: Missing required env variables` | 환경 변수 미설정 | Vercel Dashboard → Settings → Environment Variables에서 추가 |
| `Deployment disabled for branch` | 브랜치 배포 설정 문제 | Vercel Dashboard → Settings → Git → Production Branch를 main으로 설정 |

**Testing**:
```bash
# Production 배포 URL 확인
curl https://creator-ai.vercel.app/api/health

# Preview 배포 확인 (PR 생성 후)
git checkout -b feature/test
git push origin feature/test
# Vercel bot이 PR에 Preview URL 코멘트 추가 확인
```

**Dependencies**:
- GitHub 저장소 생성 완료
- Next.js 프로젝트 초기화 완료

**Estimated Time**: 1 hour

---

### TICKET-007-002: Supabase 프로덕션 환경 설정

**Description**:
Supabase 프로덕션 프로젝트를 생성하고 데이터베이스, 인증, 스토리지를 설정합니다.

**Acceptance Criteria**:
- [ ] Supabase 프로덕션 프로젝트 생성 완료
- [ ] Database 연결 테스트 성공
- [ ] Row Level Security (RLS) 정책 활성화
- [ ] Storage Bucket 생성 (video-uploads, thumbnails)
- [ ] API Keys 발급 (anon, service_role)
- [ ] Database URL 및 연결 정보 확보

**Implementation Guide**:

1. **Supabase 프로젝트 생성**
   ```bash
   # Supabase CLI 설치
   npm install -g supabase

   # Supabase 로그인
   supabase login

   # 프로젝트 초기화 (로컬)
   supabase init

   # 원격 프로젝트 연동
   supabase link --project-ref your-project-ref
   ```

2. **Database 설정**
   - Supabase Dashboard → Database → Tables
   - 필요한 테이블 생성 (users, videos, thumbnails 등)
   - RLS 정책 활성화:
   ```sql
   -- users 테이블 RLS 활성화
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;

   -- 정책: 사용자는 자신의 데이터만 조회 가능
   CREATE POLICY "Users can view own data"
     ON users
     FOR SELECT
     USING (auth.uid() = id);

   -- videos 테이블 RLS 활성화
   ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

   -- 정책: 사용자는 자신의 비디오만 조회/생성 가능
   CREATE POLICY "Users can view own videos"
     ON videos
     FOR SELECT
     USING (auth.uid() = user_id);

   CREATE POLICY "Users can create own videos"
     ON videos
     FOR INSERT
     WITH CHECK (auth.uid() = user_id);
   ```

3. **Storage Bucket 생성**
   ```bash
   # Supabase CLI로 Storage 설정
   supabase storage create video-uploads --public
   supabase storage create thumbnails --public
   ```

   또는 Dashboard에서:
   - Supabase Dashboard → Storage → Create bucket
   - Bucket name: `video-uploads`
   - Public: true
   - Allowed MIME types: `video/mp4, video/webm`
   - Max file size: 100MB

4. **API Keys 확보**
   - Supabase Dashboard → Settings → API
   - Project URL: `https://your-project.supabase.co`
   - anon public key: `eyJhbGc...` (클라이언트용)
   - service_role key: `eyJhbGc...` (서버용, 비공개)

**Validation Steps**:
```bash
# 1. Supabase 연결 테스트
supabase db ping

# 2. 마이그레이션 상태 확인
supabase db remote commit

# 3. Storage 버킷 확인
supabase storage list

# 4. 환경 변수 테스트 (Node.js)
node -e "
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://your-project.supabase.co',
  'your-anon-key'
);
supabase.from('users').select('count').then(console.log);
"

# 5. Database 연결 테스트
psql postgresql://postgres:password@db.your-project.supabase.co:5432/postgres \
  -c "SELECT version();"
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `Error: Project not found` | 프로젝트 ref 오류 | Supabase Dashboard → Settings → General에서 Project Ref 확인 |
| `Connection timeout` | 방화벽 또는 네트워크 문제 | IPv4 대신 IPv6 확인, 또는 VPN 비활성화 |
| `RLS policy blocks query` | RLS 정책이 너무 엄격 | Policy를 `USING (true)`로 임시 완화하여 테스트 |
| `Storage upload fails` | MIME type 또는 파일 크기 제한 | Bucket 설정에서 Allowed MIME types 및 Max file size 확인 |

**Testing**:
```javascript
// test/supabase-connection.test.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

describe('Supabase Connection', () => {
  it('should connect to database', async () => {
    const { data, error } = await supabase.from('users').select('count');
    expect(error).toBeNull();
  });

  it('should upload file to storage', async () => {
    const file = new Blob(['test'], { type: 'text/plain' });
    const { data, error } = await supabase.storage
      .from('video-uploads')
      .upload('test.txt', file);
    expect(error).toBeNull();
  });
});
```

**Dependencies**:
- Supabase 계정 생성 완료
- ERD 스키마 설계 완료 (EPIC-001)

**Estimated Time**: 2 hours

---

### TICKET-007-003: 환경 변수 관리 (Production/Staging 분리)

**Description**:
Vercel에서 Production, Staging(Preview), Development 환경별로 환경 변수를 분리하여 관리합니다.

**Acceptance Criteria**:
- [ ] .env.example 파일 생성 완료
- [ ] Vercel Dashboard에 Production 환경 변수 설정 완료
- [ ] Vercel Dashboard에 Preview 환경 변수 설정 완료
- [ ] Development용 .env.local 파일 생성 (git 제외)
- [ ] 민감 정보 (API Keys) 암호화 저장 확인
- [ ] 환경별 변수 로드 테스트 성공

**Implementation Guide**:

1. **환경 변수 파일 구조**
   ```
   .env.example          # 템플릿 (Git 커밋 O)
   .env.local            # 로컬 개발용 (Git 제외)
   .env.production       # 프로덕션용 (Vercel에만 존재)
   .env.preview          # Staging용 (Vercel에만 존재)
   ```

2. **.env.example 생성**
   ```bash
   # .env.example

   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

   # OpenAI
   OPENAI_API_KEY=sk-...

   # Replicate (Video AI)
   REPLICATE_API_TOKEN=r8_...

   # Vercel (자동 주입)
   VERCEL_URL=auto-injected
   VERCEL_ENV=auto-injected

   # App Config
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_MAX_VIDEO_SIZE_MB=100
   ```

3. **.gitignore 설정**
   ```bash
   # .gitignore
   .env.local
   .env*.local
   .env.production
   .env.preview
   ```

4. **Vercel 환경 변수 설정**
   ```bash
   # Vercel CLI로 환경 변수 추가
   vercel env add NEXT_PUBLIC_SUPABASE_URL production
   # ✔ What's the value of NEXT_PUBLIC_SUPABASE_URL? https://prod.supabase.co

   vercel env add NEXT_PUBLIC_SUPABASE_URL preview
   # ✔ What's the value of NEXT_PUBLIC_SUPABASE_URL? https://staging.supabase.co

   # 민감 정보는 대화형으로 입력
   vercel env add OPENAI_API_KEY production
   vercel env add SUPABASE_SERVICE_ROLE_KEY production
   ```

   또는 Dashboard에서:
   - Vercel Dashboard → Settings → Environment Variables
   - Add New Variable
   - Key: `OPENAI_API_KEY`
   - Value: `sk-...`
   - Environments: Production, Preview (선택)

5. **환경별 설정 로직 (next.config.js)**
   ```javascript
   // next.config.js
   const isDevelopment = process.env.NODE_ENV === 'development';
   const isProduction = process.env.VERCEL_ENV === 'production';
   const isPreview = process.env.VERCEL_ENV === 'preview';

   module.exports = {
     env: {
       ENVIRONMENT: isProduction ? 'production' : isPreview ? 'preview' : 'development',
     },
     publicRuntimeConfig: {
       appUrl: process.env.NEXT_PUBLIC_APP_URL ||
               (isProduction ? 'https://creator-ai.com' :
                isPreview ? `https://${process.env.VERCEL_URL}` :
                'http://localhost:3000'),
     },
   };
   ```

6. **환경 변수 로드 유틸리티**
   ```typescript
   // lib/config/env.ts

   export const env = {
     supabase: {
       url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
       anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
       serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
     },
     openai: {
       apiKey: process.env.OPENAI_API_KEY!,
     },
     replicate: {
       apiToken: process.env.REPLICATE_API_TOKEN!,
     },
     app: {
       url: process.env.NEXT_PUBLIC_APP_URL!,
       environment: process.env.VERCEL_ENV || 'development',
       maxVideoSizeMB: parseInt(process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || '100'),
     },
   };

   // 환경 변수 검증
   export function validateEnv() {
     const required = [
       'NEXT_PUBLIC_SUPABASE_URL',
       'NEXT_PUBLIC_SUPABASE_ANON_KEY',
       'OPENAI_API_KEY',
     ];

     const missing = required.filter((key) => !process.env[key]);

     if (missing.length > 0) {
       throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
     }
   }
   ```

**Validation Steps**:
```bash
# 1. 환경 변수 목록 확인
vercel env ls

# 2. 특정 환경 변수 값 확인 (Production)
vercel env pull .env.production --environment production

# 3. 로컬에서 환경 변수 로드 테스트
node -e "require('dotenv').config({ path: '.env.local' }); console.log(process.env.OPENAI_API_KEY);"

# 4. Next.js 빌드 시 환경 변수 확인
NEXT_PUBLIC_SUPABASE_URL=test pnpm build
# → 빌드 성공 시 환경 변수 정상 로드

# 5. Vercel 배포 후 환경 변수 확인
curl https://creator-ai.vercel.app/api/env-check
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `Missing environment variable` | 환경 변수 미설정 | Vercel Dashboard → Environment Variables에서 추가 |
| `Invalid API key` | 잘못된 키 값 | API 키 재발급 후 Vercel에 업데이트 |
| `NEXT_PUBLIC_* not accessible` | 클라이언트 변수 누락 | `NEXT_PUBLIC_` 접두사 확인 |
| `Environment mismatch` | Preview와 Production 환경 혼동 | `process.env.VERCEL_ENV`로 환경 구분 |

**Testing**:
```javascript
// test/env-config.test.js
import { env, validateEnv } from '@/lib/config/env';

describe('Environment Configuration', () => {
  it('should load all required env variables', () => {
    expect(() => validateEnv()).not.toThrow();
  });

  it('should have valid Supabase URL', () => {
    expect(env.supabase.url).toMatch(/^https:\/\/.+\.supabase\.co$/);
  });

  it('should have OpenAI API key', () => {
    expect(env.openai.apiKey).toMatch(/^sk-/);
  });

  it('should detect correct environment', () => {
    expect(['production', 'preview', 'development']).toContain(env.app.environment);
  });
});
```

**Dependencies**:
- Supabase 프로젝트 생성 완료 (TICKET-007-002)
- OpenAI API 키 발급 완료

**Estimated Time**: 1.5 hours

---

### TICKET-007-004: CI/CD 파이프라인 설정

**Description**:
GitHub Actions와 Vercel을 연동하여 코드 푸시 시 자동 테스트, 빌드, 배포 파이프라인을 구축합니다.

**Acceptance Criteria**:
- [ ] GitHub Actions workflow 파일 생성 완료
- [ ] main 브랜치 push 시 자동 배포 확인
- [ ] PR 생성 시 Preview 배포 확인
- [ ] 테스트 실패 시 배포 차단 확인
- [ ] Slack 알림 설정 완료 (선택)
- [ ] 배포 후 Smoke Test 실행 확인

**Implementation Guide**:

1. **GitHub Actions Workflow 생성**
   ```yaml
   # .github/workflows/deploy.yml

   name: Deploy to Vercel

   on:
     push:
       branches: [main]
     pull_request:
       branches: [main]

   env:
     VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
     VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}

   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4

         - name: Setup Node.js
           uses: actions/setup-node@v4
           with:
             node-version: '20'

         - name: Install pnpm
           uses: pnpm/action-setup@v3
           with:
             version: 8

         - name: Install dependencies
           run: pnpm install --frozen-lockfile

         - name: Run linter
           run: pnpm lint

         - name: Run type check
           run: pnpm type-check

         - name: Run tests
           run: pnpm test
           env:
             NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
             NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}

     deploy-preview:
       runs-on: ubuntu-latest
       needs: test
       if: github.event_name == 'pull_request'
       steps:
         - uses: actions/checkout@v4

         - name: Install Vercel CLI
           run: npm install -g vercel@latest

         - name: Pull Vercel Environment
           run: vercel pull --yes --environment=preview --token=${{ secrets.VERCEL_TOKEN }}

         - name: Build Project
           run: vercel build --token=${{ secrets.VERCEL_TOKEN }}

         - name: Deploy to Vercel (Preview)
           id: deploy
           run: |
             url=$(vercel deploy --prebuilt --token=${{ secrets.VERCEL_TOKEN }})
             echo "preview_url=$url" >> $GITHUB_OUTPUT

         - name: Comment PR with Preview URL
           uses: actions/github-script@v7
           with:
             script: |
               github.rest.issues.createComment({
                 issue_number: context.issue.number,
                 owner: context.repo.owner,
                 repo: context.repo.repo,
                 body: '🚀 Preview deployed: ${{ steps.deploy.outputs.preview_url }}'
               })

     deploy-production:
       runs-on: ubuntu-latest
       needs: test
       if: github.event_name == 'push' && github.ref == 'refs/heads/main'
       steps:
         - uses: actions/checkout@v4

         - name: Install Vercel CLI
           run: npm install -g vercel@latest

         - name: Pull Vercel Environment
           run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}

         - name: Build Project
           run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}

         - name: Deploy to Vercel (Production)
           id: deploy
           run: |
             url=$(vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }})
             echo "production_url=$url" >> $GITHUB_OUTPUT

         - name: Run Smoke Tests
           run: |
             sleep 10
             curl -f ${{ steps.deploy.outputs.production_url }}/api/health || exit 1

         - name: Notify Slack (Success)
           if: success()
           uses: slackapi/slack-github-action@v1
           with:
             webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
             payload: |
               {
                 "text": "✅ Production deployment successful: ${{ steps.deploy.outputs.production_url }}"
               }

         - name: Notify Slack (Failure)
           if: failure()
           uses: slackapi/slack-github-action@v1
           with:
             webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
             payload: |
               {
                 "text": "❌ Production deployment failed: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}"
               }
   ```

2. **GitHub Secrets 설정**
   ```bash
   # Vercel 토큰 발급
   vercel login
   vercel token create

   # GitHub Repository → Settings → Secrets and variables → Actions
   # 다음 Secrets 추가:
   # - VERCEL_TOKEN: (Vercel CLI 토큰)
   # - VERCEL_ORG_ID: (Vercel 조직 ID)
   # - VERCEL_PROJECT_ID: (Vercel 프로젝트 ID)
   # - NEXT_PUBLIC_SUPABASE_URL
   # - NEXT_PUBLIC_SUPABASE_ANON_KEY
   # - SLACK_WEBHOOK_URL (선택)
   ```

   Vercel 프로젝트 ID 확인:
   ```bash
   # .vercel/project.json 파일 생성
   vercel link
   cat .vercel/project.json
   # {
   #   "orgId": "team_...",
   #   "projectId": "prj_..."
   # }
   ```

3. **package.json 스크립트 추가**
   ```json
   {
     "scripts": {
       "dev": "next dev",
       "build": "next build",
       "start": "next start",
       "lint": "next lint",
       "type-check": "tsc --noEmit",
       "test": "jest --passWithNoTests",
       "test:watch": "jest --watch",
       "test:ci": "jest --ci --coverage --maxWorkers=2"
     }
   }
   ```

4. **Vercel 설정 (vercel.json)**
   ```json
   {
     "buildCommand": "pnpm build",
     "devCommand": "pnpm dev",
     "installCommand": "pnpm install",
     "framework": "nextjs",
     "regions": ["icn1"],
     "git": {
       "deploymentEnabled": {
         "main": true
       }
     },
     "github": {
       "silent": false,
       "autoAlias": true
     }
   }
   ```

**Validation Steps**:
```bash
# 1. GitHub Actions workflow 문법 검증
cat .github/workflows/deploy.yml | docker run --rm -i rhysd/actionlint -

# 2. 로컬에서 Vercel 빌드 테스트
vercel build

# 3. GitHub Actions 실행 트리거
git commit --allow-empty -m "Test CI/CD pipeline"
git push origin main

# 4. GitHub Actions 로그 확인
gh run list
gh run view <run-id> --log

# 5. Deployment 상태 확인
vercel ls
vercel inspect <deployment-url>

# 6. Smoke Test 수동 실행
curl -f https://creator-ai.vercel.app/api/health
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `Error: Vercel token is invalid` | 토큰 만료 또는 오류 | `vercel token create`로 재발급 후 GitHub Secrets 업데이트 |
| `Build failed: pnpm not found` | pnpm 미설치 | GitHub Actions에 `pnpm/action-setup@v3` 추가 |
| `Tests failed` | 테스트 코드 오류 | 로컬에서 `pnpm test` 실행하여 수정 |
| `Deployment skipped` | GitHub branch 설정 오류 | `.github/workflows/deploy.yml`에서 `branches: [main]` 확인 |
| `Smoke test timeout` | Health API 미구현 | TICKET-007-006 완료 후 재시도 |

**Testing**:
```bash
# 1. PR 생성 후 Preview 배포 테스트
git checkout -b feature/test-ci
git commit --allow-empty -m "Test preview deployment"
git push origin feature/test-ci
gh pr create --title "Test CI/CD" --body "Testing preview deployment"

# 2. GitHub Actions 실행 확인
gh run watch

# 3. Preview URL 확인 (PR 코멘트에서)
gh pr view --web

# 4. Production 배포 테스트
git checkout main
git merge feature/test-ci
git push origin main

# 5. Deployment 성공 확인
vercel ls --prod
```

**Dependencies**:
- GitHub 저장소 생성 완료
- Vercel 프로젝트 설정 완료 (TICKET-007-001)
- Health Check API 구현 완료 (TICKET-007-006)

**Estimated Time**: 3 hours

---

### TICKET-007-005: Domain 연결 및 SSL 설정

**Description**:
커스텀 도메인(creator-ai.com)을 Vercel 프로젝트에 연결하고 자동 SSL 인증서를 설정합니다.

**Acceptance Criteria**:
- [ ] 도메인 DNS 설정 완료 (A/CNAME 레코드)
- [ ] Vercel 프로젝트에 도메인 추가 완료
- [ ] SSL 인증서 자동 발급 확인 (Let's Encrypt)
- [ ] HTTPS 리다이렉트 설정 완료
- [ ] www 서브도메인 리다이렉트 설정 (선택)
- [ ] DNS 전파 및 도메인 접근 테스트 성공

**Implementation Guide**:

1. **도메인 구매 (예시: Namecheap, GoDaddy)**
   - 도메인: `creator-ai.com`
   - 도메인 등록 기관에서 DNS 관리 접근

2. **Vercel에 도메인 추가**
   ```bash
   # Vercel CLI로 도메인 추가
   vercel domains add creator-ai.com

   # 또는 Dashboard에서:
   # Vercel Dashboard → Project → Settings → Domains
   # → Add Domain → creator-ai.com
   ```

3. **DNS 레코드 설정**

   Vercel이 제공하는 DNS 설정 정보 확인:
   ```bash
   vercel domains inspect creator-ai.com
   ```

   도메인 등록 기관 DNS 관리 페이지에서 설정:

   **Option 1: A Record (권장)**
   ```
   Type: A
   Host: @
   Value: 76.76.21.21 (Vercel IP)
   TTL: 3600
   ```

   **Option 2: CNAME Record**
   ```
   Type: CNAME
   Host: @
   Value: cname.vercel-dns.com
   TTL: 3600
   ```

   **www 서브도메인 리다이렉트**
   ```
   Type: CNAME
   Host: www
   Value: cname.vercel-dns.com
   TTL: 3600
   ```

4. **Vercel에서 SSL 자동 발급**
   - Vercel이 Let's Encrypt 인증서 자동 발급
   - DNS 전파 후 자동 활성화 (최대 48시간, 보통 10분 내)
   - Vercel Dashboard → Domains에서 SSL 상태 확인

5. **HTTPS 리다이렉트 설정 (next.config.js)**
   ```javascript
   // next.config.js
   module.exports = {
     async redirects() {
       return [
         // www → non-www 리다이렉트
         {
           source: '/:path*',
           has: [
             {
               type: 'host',
               value: 'www.creator-ai.com',
             },
           ],
           destination: 'https://creator-ai.com/:path*',
           permanent: true,
         },
       ];
     },
     async headers() {
       return [
         {
           source: '/:path*',
           headers: [
             // HSTS (HTTP Strict Transport Security)
             {
               key: 'Strict-Transport-Security',
               value: 'max-age=31536000; includeSubDomains',
             },
           ],
         },
       ];
     },
   };
   ```

6. **vercel.json 설정**
   ```json
   {
     "redirects": [
       {
         "source": "/",
         "has": [
           {
             "type": "host",
             "value": "www.creator-ai.com"
           }
         ],
         "destination": "https://creator-ai.com",
         "permanent": true
       }
     ]
   }
   ```

**Validation Steps**:
```bash
# 1. DNS 전파 확인
nslookup creator-ai.com
# → Vercel IP (76.76.21.21) 확인

# 2. DNS 전파 상태 체크 (온라인 툴)
# https://dnschecker.org/#A/creator-ai.com

# 3. SSL 인증서 확인
curl -vI https://creator-ai.com 2>&1 | grep -i "SSL certificate"
# → Let's Encrypt 인증서 확인

# 4. HTTPS 리다이렉트 테스트
curl -I http://creator-ai.com
# → Location: https://creator-ai.com (301 Redirect)

# 5. www 리다이렉트 테스트
curl -I https://www.creator-ai.com
# → Location: https://creator-ai.com (301 Redirect)

# 6. 브라우저에서 접근 테스트
# https://creator-ai.com → 정상 접속 확인
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `Domain not verified` | DNS 전파 지연 | 최대 48시간 대기, `dig creator-ai.com`으로 확인 |
| `SSL certificate pending` | Let's Encrypt 발급 중 | Vercel Dashboard에서 "Renew Certificate" 클릭 |
| `DNS_PROBE_FINISHED_NXDOMAIN` | DNS 레코드 오류 | A Record 값이 76.76.21.21인지 확인 |
| `ERR_TOO_MANY_REDIRECTS` | 리다이렉트 루프 | next.config.js의 redirects 설정 확인 |
| `Certificate expired` | 자동 갱신 실패 | Vercel Support 문의 (자동 갱신 보통 90일) |

**Testing**:
```bash
# SSL Labs 보안 테스트
# https://www.ssllabs.com/ssltest/analyze.html?d=creator-ai.com

# 다양한 브라우저/디바이스에서 테스트
curl -I https://creator-ai.com
curl -I https://www.creator-ai.com
curl -I http://creator-ai.com

# SSL 인증서 만료일 확인
echo | openssl s_client -servername creator-ai.com -connect creator-ai.com:443 2>/dev/null | openssl x509 -noout -dates
```

**Dependencies**:
- Vercel 프로젝트 배포 완료 (TICKET-007-001)
- 도메인 구매 완료

**Estimated Time**: 1 hour (DNS 전파 대기 시간 제외)

---

### TICKET-007-006: Health Check API 엔드포인트

**Description**:
애플리케이션 상태를 확인할 수 있는 Health Check API를 구현하여 CI/CD Smoke Test 및 모니터링에 활용합니다.

**Acceptance Criteria**:
- [ ] `/api/health` 엔드포인트 구현 완료
- [ ] 응답 시간 1초 이내
- [ ] Database 연결 상태 확인 포함
- [ ] OpenAI API 연결 상태 확인 포함
- [ ] Supabase Storage 연결 상태 확인 포함
- [ ] JSON 형식 응답 반환
- [ ] CI/CD 파이프라인에서 Smoke Test로 활용 가능

**Implementation Guide**:

1. **Health Check API 구현**
   ```typescript
   // app/api/health/route.ts

   import { NextRequest, NextResponse } from 'next/server';
   import { createClient } from '@supabase/supabase-js';

   export const runtime = 'edge'; // Edge Runtime으로 빠른 응답

   interface HealthCheckResult {
     status: 'healthy' | 'degraded' | 'unhealthy';
     timestamp: string;
     version: string;
     environment: string;
     checks: {
       database: CheckStatus;
       openai: CheckStatus;
       storage: CheckStatus;
     };
     uptime: number;
   }

   interface CheckStatus {
     status: 'pass' | 'fail';
     responseTime?: number;
     error?: string;
   }

   export async function GET(request: NextRequest) {
     const startTime = Date.now();

     const checks = {
       database: await checkDatabase(),
       openai: await checkOpenAI(),
       storage: await checkStorage(),
     };

     const allHealthy = Object.values(checks).every((check) => check.status === 'pass');
     const someFailing = Object.values(checks).some((check) => check.status === 'fail');

     const result: HealthCheckResult = {
       status: allHealthy ? 'healthy' : someFailing ? 'degraded' : 'unhealthy',
       timestamp: new Date().toISOString(),
       version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
       environment: process.env.VERCEL_ENV || 'development',
       checks,
       uptime: Date.now() - startTime,
     };

     const statusCode = result.status === 'healthy' ? 200 : 503;

     return NextResponse.json(result, { status: statusCode });
   }

   async function checkDatabase(): Promise<CheckStatus> {
     try {
       const start = Date.now();
       const supabase = createClient(
         process.env.NEXT_PUBLIC_SUPABASE_URL!,
         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
       );

       const { error } = await supabase.from('users').select('count').limit(1);

       if (error) throw error;

       return {
         status: 'pass',
         responseTime: Date.now() - start,
       };
     } catch (error) {
       return {
         status: 'fail',
         error: error instanceof Error ? error.message : 'Unknown error',
       };
     }
   }

   async function checkOpenAI(): Promise<CheckStatus> {
     try {
       const start = Date.now();

       const response = await fetch('https://api.openai.com/v1/models', {
         method: 'GET',
         headers: {
           'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
         },
         signal: AbortSignal.timeout(5000), // 5초 타임아웃
       });

       if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`);

       return {
         status: 'pass',
         responseTime: Date.now() - start,
       };
     } catch (error) {
       return {
         status: 'fail',
         error: error instanceof Error ? error.message : 'Unknown error',
       };
     }
   }

   async function checkStorage(): Promise<CheckStatus> {
     try {
       const start = Date.now();
       const supabase = createClient(
         process.env.NEXT_PUBLIC_SUPABASE_URL!,
         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
       );

       const { data, error } = await supabase.storage.listBuckets();

       if (error) throw error;

       return {
         status: 'pass',
         responseTime: Date.now() - start,
       };
     } catch (error) {
       return {
         status: 'fail',
         error: error instanceof Error ? error.message : 'Unknown error',
       };
     }
   }
   ```

2. **환경 변수 추가**
   ```bash
   # .env.example에 추가
   NEXT_PUBLIC_APP_VERSION=1.0.0
   ```

3. **CI/CD에서 Health Check 활용**
   ```yaml
   # .github/workflows/deploy.yml (일부)

   - name: Run Smoke Tests
     run: |
       sleep 10
       response=$(curl -s https://creator-ai.vercel.app/api/health)
       status=$(echo $response | jq -r '.status')
       if [ "$status" != "healthy" ]; then
         echo "Health check failed: $response"
         exit 1
       fi
   ```

4. **모니터링 도구 연동 (선택)**
   ```bash
   # Uptime Robot, Pingdom, StatusCake 등에 등록
   # URL: https://creator-ai.com/api/health
   # Interval: 5분
   # Expected Response: 200
   # Keyword: "healthy"
   ```

**Validation Steps**:
```bash
# 1. 로컬에서 Health Check 테스트
curl http://localhost:3000/api/health | jq

# 2. 응답 시간 측정
time curl -s http://localhost:3000/api/health > /dev/null

# 3. Production에서 테스트
curl https://creator-ai.com/api/health | jq

# 4. 각 체크 항목 개별 확인
curl -s https://creator-ai.com/api/health | jq '.checks.database'
curl -s https://creator-ai.com/api/health | jq '.checks.openai'
curl -s https://creator-ai.com/api/health | jq '.checks.storage'

# 5. 부하 테스트 (100회 요청)
for i in {1..100}; do
  curl -s https://creator-ai.com/api/health > /dev/null &
done
wait
```

**Expected Errors & Solutions**:

| Error | Cause | Solution |
|-------|-------|----------|
| `503 Service Unavailable` | 하나 이상의 체크 실패 | 응답 JSON의 `checks` 필드에서 실패한 서비스 확인 |
| `Timeout after 5000ms` | 외부 API 응답 지연 | `AbortSignal.timeout` 값을 10000ms로 증가 |
| `Database check failed` | Supabase 연결 오류 | 환경 변수 확인, RLS 정책 확인 |
| `OpenAI API error: 401` | API 키 오류 | Vercel 환경 변수에서 `OPENAI_API_KEY` 재확인 |

**Testing**:
```typescript
// test/api/health.test.ts

describe('Health Check API', () => {
  it('should return 200 when all checks pass', async () => {
    const response = await fetch('http://localhost:3000/api/health');
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe('healthy');
  });

  it('should check database connection', async () => {
    const response = await fetch('http://localhost:3000/api/health');
    const data = await response.json();

    expect(data.checks.database.status).toBe('pass');
    expect(data.checks.database.responseTime).toBeLessThan(1000);
  });

  it('should check OpenAI API', async () => {
    const response = await fetch('http://localhost:3000/api/health');
    const data = await response.json();

    expect(data.checks.openai.status).toBe('pass');
  });

  it('should return 503 when checks fail', async () => {
    // Mock failed Supabase connection
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Connection failed'));

    const response = await fetch('http://localhost:3000/api/health');
    expect(response.status).toBe(503);
  });
});
```

**Performance Optimization**:
```typescript
// 병렬 실행으로 응답 시간 단축
const checks = await Promise.all([
  checkDatabase(),
  checkOpenAI(),
  checkStorage(),
]).then(([database, openai, storage]) => ({
  database,
  openai,
  storage,
}));
```

**Dependencies**:
- Supabase 프로젝트 설정 완료 (TICKET-007-002)
- 환경 변수 설정 완료 (TICKET-007-003)

**Estimated Time**: 2 hours

---

## 전체 추정 시간

- TICKET-007-001: Vercel 프로젝트 초기 설정 - 1 hour
- TICKET-007-002: Supabase 프로덕션 환경 설정 - 2 hours
- TICKET-007-003: 환경 변수 관리 (Production/Staging 분리) - 1.5 hours
- TICKET-007-004: CI/CD 파이프라인 설정 - 3 hours
- TICKET-007-005: Domain 연결 및 SSL 설정 - 1 hour
- TICKET-007-006: Health Check API 엔드포인트 - 2 hours

**Total**: 10.5 hours

---

## 의존성 그래프

```
TICKET-007-001 (Vercel 설정)
    ↓
TICKET-007-002 (Supabase 설정)
    ↓
TICKET-007-003 (환경 변수)
    ↓
TICKET-007-006 (Health Check API)
    ↓
TICKET-007-004 (CI/CD 파이프라인)
    ↓
TICKET-007-005 (Domain & SSL)
```

---

## 핵심 체크리스트

### 배포 전 확인사항
- [ ] 모든 환경 변수가 Vercel에 등록되었는가?
- [ ] .env.example 파일이 최신 상태인가?
- [ ] 민감 정보가 Git에 커밋되지 않았는가? (.gitignore 확인)
- [ ] Health Check API가 200 응답을 반환하는가?
- [ ] 로컬에서 `pnpm build` 성공하는가?

### 배포 후 확인사항
- [ ] Production URL에서 정상 접속되는가?
- [ ] HTTPS가 활성화되었는가?
- [ ] Database 연결이 정상인가?
- [ ] OpenAI API 호출이 성공하는가?
- [ ] Storage 업로드가 작동하는가?
- [ ] CI/CD 파이프라인이 자동 실행되는가?

---

## 참고 자료

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Vercel CLI Reference](https://vercel.com/docs/cli)
