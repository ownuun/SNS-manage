# Vercel 배포 가이드

Creator AI 프로젝트를 Vercel에 배포하는 단계별 가이드입니다.

## 📋 사전 준비사항

- GitHub 계정 (코드 저장소)
- Vercel 계정 (https://vercel.com)
- 완료된 환경 변수 설정 (DATABASE_URL, OPENAI_API_KEY 등)

---

## 1️⃣ Vercel 계정 생성 및 로그인

### 1.1 Vercel 회원가입
1. https://vercel.com 접속
2. "Sign Up" 클릭
3. GitHub 계정으로 연동 로그인 (권장)
4. 이메일 인증 완료

### 1.2 Vercel CLI 설치 (선택사항)
```bash
npm install -g vercel
```

---

## 2️⃣ GitHub 저장소 준비

### 2.1 코드 푸시
프로젝트를 GitHub에 푸시합니다:

```bash
# Git 초기화 (아직 안 했다면)
cd creator-ai
git init
git add .
git commit -m "feat: Initial commit for Creator AI"

# GitHub 저장소 생성 후 원격 연결
git remote add origin https://github.com/YOUR_USERNAME/creator-ai.git
git branch -M main
git push -u origin main
```

### 2.2 .gitignore 확인
민감한 정보가 포함되지 않았는지 확인:
- `.env.local` (환경 변수 파일)
- `node_modules/`
- `.next/`

---

## 3️⃣ Vercel 프로젝트 생성

### 3.1 프로젝트 임포트
1. Vercel 대시보드 접속 (https://vercel.com/dashboard)
2. "Add New..." → "Project" 클릭
3. GitHub 저장소 연동:
   - "Import Git Repository" 선택
   - `creator-ai` 저장소 선택
   - "Import" 클릭

### 3.2 프로젝트 설정
- **Framework Preset**: Next.js (자동 감지)
- **Root Directory**: `./` (기본값)
- **Build Command**: `npm run build` (자동 설정)
- **Output Directory**: `.next` (자동 설정)
- **Install Command**: `npm install` (자동 설정)

---

## 4️⃣ 환경 변수 설정

### 4.1 Environment Variables 추가
Vercel 프로젝트 설정에서 다음 환경 변수를 추가합니다:

1. Vercel 대시보드 → 프로젝트 선택 → "Settings" → "Environment Variables"
2. 아래 변수들을 **Production, Preview, Development** 모두 체크하여 추가:

#### 필수 환경 변수

```bash
# Database (Supabase)
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?pgbouncer=true&connection_limit=1

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Instagram (선택사항)
INSTAGRAM_CLIENT_ID=your-instagram-client-id
INSTAGRAM_CLIENT_SECRET=your-instagram-client-secret
NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI=https://your-domain.vercel.app/api/auth/instagram/callback

# Twitter (선택사항)
TWITTER_CLIENT_ID=your-twitter-client-id
TWITTER_CLIENT_SECRET=your-twitter-client-secret
NEXT_PUBLIC_TWITTER_REDIRECT_URI=https://your-domain.vercel.app/api/auth/twitter/callback

# App URL
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

#### 환경 변수 입력 방법
- **Key**: 환경 변수 이름 (예: `DATABASE_URL`)
- **Value**: 환경 변수 값 (Supabase, OpenAI 등에서 복사)
- **Environments**: Production, Preview, Development 모두 선택

### 4.2 DATABASE_URL 설정 주의사항

Vercel에서는 **Connection Pooling**을 사용해야 합니다:

```
# ❌ 잘못된 예 (직접 연결)
DATABASE_URL=postgresql://USER:PASSWORD@db.xxx.supabase.co:5432/postgres

# ✅ 올바른 예 (Pooler 연결)
DATABASE_URL=postgresql://USER:PASSWORD@db.xxx.supabase.co:6543/postgres?pgbouncer=true&connection_limit=1
```

**Supabase에서 Pooler URL 가져오기:**
1. Supabase 대시보드 → "Database" → "Connection Pooling"
2. "Connection string" 복사 (포트 6543 사용)
3. `?pgbouncer=true&connection_limit=1` 파라미터 추가

---

## 5️⃣ 배포 실행

### 5.1 첫 배포
1. Vercel 프로젝트 설정 완료 후 "Deploy" 클릭
2. 빌드 로그 확인 (약 1-3분 소요)
3. 배포 완료 후 도메인 주소 확인:
   - 예: `https://creator-ai-xxxx.vercel.app`

### 5.2 배포 상태 확인
- **Building**: 빌드 진행 중
- **Ready**: 배포 완료 (접속 가능)
- **Error**: 빌드 실패 (로그 확인 필요)

### 5.3 빌드 실패 시 대처
빌드 로그에서 에러 메시지 확인:
1. 환경 변수 누락 확인
2. TypeScript 에러 수정
3. 의존성 문제 해결

---

## 6️⃣ 자동 배포 설정

### 6.1 GitHub 연동 자동 배포
Vercel은 기본적으로 GitHub 푸시 시 자동 배포됩니다:

- **main 브랜치 푸시** → Production 배포
- **다른 브랜치 푸시** → Preview 배포 (미리보기)
- **Pull Request 생성** → Preview 배포 (PR당 고유 URL)

### 6.2 배포 트리거 설정
Vercel 프로젝트 설정 → "Git" → "Ignored Build Step"에서 조건 설정 가능:

```bash
# 예: docs 폴더만 변경 시 배포 건너뛰기
if [[ "$VERCEL_GIT_COMMIT_MESSAGE" == *"[skip ci]"* ]]; then exit 0; fi
```

---

## 7️⃣ 도메인 설정 (선택사항)

### 7.1 커스텀 도메인 추가
1. Vercel 프로젝트 → "Settings" → "Domains"
2. "Add Domain" 클릭
3. 도메인 입력 (예: `creator-ai.com`)
4. DNS 레코드 추가:
   - **Type**: A Record
   - **Name**: `@`
   - **Value**: `76.76.21.21` (Vercel IP)

### 7.2 www 서브도메인 추가
- **Type**: CNAME
- **Name**: `www`
- **Value**: `cname.vercel-dns.com`

---

## 8️⃣ Prisma 마이그레이션 적용

### 8.1 Production DB 마이그레이션
Vercel에서는 `postinstall` 스크립트로 Prisma Client를 자동 생성합니다:

```json
// package.json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

### 8.2 마이그레이션 실행
로컬에서 Production DB에 마이그레이션 적용:

```bash
# .env.production 파일 생성
DATABASE_URL=your-production-database-url

# 마이그레이션 실행
npx prisma migrate deploy
```

**주의**: Vercel 빌드 중에는 마이그레이션이 실행되지 않으므로, 로컬에서 수동으로 적용해야 합니다.

---

## 9️⃣ CI/CD 파이프라인 (선택사항)

GitHub Actions를 사용한 추가 CI/CD 설정은 `.github/workflows/ci.yml` 참조.

### CI 워크플로우 포함 내용:
- TypeScript 타입 체크
- ESLint 린팅
- Jest 테스트 실행
- 빌드 검증

---

## 🔟 배포 후 확인사항

### 10.1 기능 테스트
- [ ] 홈페이지 접속 확인
- [ ] API 엔드포인트 테스트 (`/api/health`)
- [ ] 데이터베이스 연결 확인
- [ ] AI 생성 기능 테스트
- [ ] SNS 연동 확인 (Instagram, Twitter)

### 10.2 성능 모니터링
Vercel Analytics 활성화 (무료):
1. 프로젝트 → "Analytics" 탭
2. "Enable Analytics" 클릭

### 10.3 로그 확인
Vercel 대시보드 → "Deployments" → 최신 배포 클릭 → "Runtime Logs"

---

## ⚠️ 주의사항

### 데이터베이스 연결 제한
- Vercel Serverless는 연결 풀링이 필요합니다.
- `DATABASE_URL`에 `?pgbouncer=true&connection_limit=1` 추가 필수

### 환경 변수 보안
- `.env.local` 파일은 절대 커밋하지 마세요.
- GitHub에 환경 변수를 푸시하지 마세요.
- Vercel 대시보드에서만 환경 변수 관리

### 빌드 시간 제한
- Vercel Free 플랜: 최대 45초 빌드 시간
- 빌드 시간 초과 시 Pro 플랜 고려

---

## 🚀 CLI를 통한 배포 (대안)

### Vercel CLI로 배포
```bash
# Vercel 로그인
vercel login

# 프로젝트 연결
vercel link

# 프로덕션 배포
vercel --prod

# 환경 변수 추가
vercel env add DATABASE_URL production
```

---

## 📚 참고 자료

- [Vercel 공식 문서](https://vercel.com/docs)
- [Next.js 배포 가이드](https://nextjs.org/docs/deployment)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [Supabase with Vercel](https://supabase.com/docs/guides/integrations/vercel)

---

## ✅ 체크리스트

배포 전 확인:
- [ ] GitHub 저장소 생성 및 코드 푸시
- [ ] Vercel 계정 생성
- [ ] 환경 변수 준비 (DATABASE_URL, OPENAI_API_KEY 등)
- [ ] `.gitignore`에 `.env.local` 포함 확인

배포 후 확인:
- [ ] Production 배포 성공
- [ ] 도메인 접속 확인
- [ ] API 엔드포인트 테스트
- [ ] 데이터베이스 연결 확인
- [ ] 환경 변수 적용 확인

---

이제 Creator AI를 Vercel에 배포할 준비가 완료되었습니다!
