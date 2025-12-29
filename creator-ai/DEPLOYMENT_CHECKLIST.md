# Creator AI 배포 체크리스트

Vercel 배포를 위한 단계별 체크리스트입니다.

## 📋 배포 전 준비사항

### 1. 환경 변수 준비
- [ ] Supabase 프로젝트 생성 완료
- [ ] DATABASE_URL 준비 (Connection Pooling URL)
- [ ] NEXT_PUBLIC_SUPABASE_URL 준비
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY 준비
- [ ] SUPABASE_SERVICE_ROLE_KEY 준비
- [ ] OPENAI_API_KEY 준비
- [ ] Instagram API 키 준비 (선택사항)
- [ ] Twitter API 키 준비 (선택사항)

### 2. 코드 저장소 준비
- [ ] GitHub 계정 생성
- [ ] GitHub 저장소 생성 (예: `creator-ai`)
- [ ] `.gitignore`에 `.env.local` 포함 확인
- [ ] 로컬 코드를 GitHub에 푸시

```bash
git add .
git commit -m "feat: Ready for Vercel deployment"
git push origin main
```

### 3. Vercel 계정 준비
- [ ] https://vercel.com 회원가입
- [ ] GitHub 계정 연동
- [ ] Vercel 대시보드 접속 확인

---

## 🚀 배포 단계

### Step 1: Vercel 프로젝트 생성
- [ ] Vercel 대시보드에서 "Add New Project" 클릭
- [ ] GitHub 저장소 선택 (`creator-ai`)
- [ ] Framework Preset: Next.js 확인
- [ ] Root Directory: `./` 확인

### Step 2: 환경 변수 설정
Vercel 프로젝트 설정 → "Environment Variables"에서 추가:

#### 필수 환경 변수
- [ ] `DATABASE_URL` (Supabase Pooler URL)
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `OPENAI_API_KEY`

#### 선택 환경 변수 (SNS 연동)
- [ ] `INSTAGRAM_CLIENT_ID`
- [ ] `INSTAGRAM_CLIENT_SECRET`
- [ ] `NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI`
- [ ] `TWITTER_CLIENT_ID`
- [ ] `TWITTER_CLIENT_SECRET`
- [ ] `NEXT_PUBLIC_TWITTER_REDIRECT_URI`

#### 앱 URL
- [ ] `NEXT_PUBLIC_APP_URL` (예: `https://creator-ai.vercel.app`)

### Step 3: 배포 실행
- [ ] "Deploy" 버튼 클릭
- [ ] 빌드 로그 확인 (1-3분 소요)
- [ ] 빌드 성공 확인

### Step 4: Prisma 마이그레이션
로컬에서 Production DB에 마이그레이션 적용:

```bash
# .env.production 생성
echo "DATABASE_URL=<your-production-db-url>" > .env.production

# 마이그레이션 실행
npx prisma migrate deploy
```

- [ ] 마이그레이션 성공 확인
- [ ] Prisma Studio로 테이블 생성 확인

---

## ✅ 배포 후 검증

### 기능 테스트
- [ ] 배포 URL 접속 (예: `https://creator-ai-xxxx.vercel.app`)
- [ ] 홈페이지 로딩 확인
- [ ] `/api/health` 엔드포인트 테스트
- [ ] AI 콘텐츠 생성 기능 테스트
- [ ] 데이터베이스 연결 확인 (사용자 생성 테스트)
- [ ] Instagram 연동 테스트 (선택사항)
- [ ] Twitter 연동 테스트 (선택사항)

### 성능 확인
- [ ] Vercel Analytics 활성화
- [ ] Runtime Logs 확인 (에러 없는지)
- [ ] 페이지 로딩 속도 확인 (< 2초)
- [ ] API 응답 속도 확인 (< 1초)

### 보안 확인
- [ ] `.env.local` 파일이 GitHub에 푸시되지 않았는지 확인
- [ ] 환경 변수가 Vercel에만 존재하는지 확인
- [ ] API 키가 노출되지 않았는지 확인

---

## 🔧 문제 해결

### 빌드 실패 시
1. Vercel 배포 로그 확인
2. 환경 변수 누락 여부 확인
3. TypeScript 에러 수정
4. 의존성 문제 해결 (`npm ci` 재실행)

### 데이터베이스 연결 실패 시
1. `DATABASE_URL`이 Connection Pooling URL인지 확인
2. `?pgbouncer=true&connection_limit=1` 파라미터 확인
3. Supabase 프로젝트가 활성화되어 있는지 확인

### API 에러 시
1. Vercel Runtime Logs 확인
2. 환경 변수가 올바르게 설정되었는지 확인
3. OpenAI API 키 유효성 확인

---

## 📚 추가 설정 (선택사항)

### 커스텀 도메인 연결
- [ ] 도메인 구매 (예: `creator-ai.com`)
- [ ] Vercel 프로젝트 → Settings → Domains
- [ ] DNS 레코드 추가 (A Record, CNAME)
- [ ] SSL 인증서 자동 발급 확인

### GitHub Actions CI/CD
- [ ] `.github/workflows/ci.yml` 파일 확인
- [ ] GitHub Secrets에 환경 변수 추가 (필요 시)
- [ ] CI 워크플로우 실행 확인

### 모니터링 설정
- [ ] Vercel Analytics 활성화
- [ ] Vercel Speed Insights 활성화
- [ ] Sentry 에러 트래킹 연동 (선택사항)

---

## 🎉 배포 완료!

모든 체크리스트를 완료했다면 Creator AI가 성공적으로 배포되었습니다.

### 다음 단계
- 사용자 피드백 수집
- 성능 모니터링
- 버그 수정 및 개선
- 새 기능 추가

---

## 📞 지원

문제가 발생하면 다음을 참조하세요:
- [Vercel 공식 문서](https://vercel.com/docs)
- [Next.js 배포 가이드](https://nextjs.org/docs/deployment)
- [Supabase 가이드](https://supabase.com/docs/guides/integrations/vercel)
- GitHub Issues: 프로젝트 저장소에 이슈 등록
