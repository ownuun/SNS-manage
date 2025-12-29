# Creator AI - Claude Code Context

## 프로젝트 개요
- 프로젝트명: Creator AI
- 서비스 유형: 웹 + 모바일 앱
- 시작일: 2025-12-29
- 기술 스택: Next.js 16.x, React 19.x, TypeScript 5.x, Tailwind CSS 4.x

## 프로젝트 진행 상황
- 완료 Wave: 6/6 (100%)
- 전체 진행률: 100%
- 최근 업데이트: 2025-12-29
- Wave 6 상태: ✅ 완료 (5개 완료, 0개 Blocked)
- 다음 단계: Vercel 배포, QA 테스트, 프로덕션 런칭

## 실행 환경
- Node.js: v18+ (권장)
- Package Manager: npm
- 개발 서버: http://localhost:3000

## 설치된 패키지
### Production
- next: ^16.1.1
- react: ^19.2.3
- react-dom: ^19.2.3
- @prisma/client: ^5.22.0
- zod: latest
- openai: ^6.15.0

### Development
- typescript: ^5.9.3
- tailwindcss: ^4.1.18
- eslint: ^9.39.2
- jest: ^30.2.0
- @testing-library/react: ^16.3.1
- prisma: ^5.22.0

## 알려진 이슈 & 해결책
(아직 없음)

## 수동 작업 필요 (⚠️ 중요)
### TICKET-002: Supabase 프로젝트 생성 및 로컬 설정
Wave 3 진행 전 권장 사항:
1. https://supabase.com 회원가입/로그인
2. 프로젝트 생성 (creator-ai, Tokyo region)
3. pgvector extension 활성화
4. .env.local 파일 생성 (API Keys 복사)
5. 상세 가이드: creator-ai/MANUAL_STEPS.md 참조

### TICKET-007: Prisma DB 마이그레이션
DATABASE_URL 설정 후 진행:
1. .env.local에 DATABASE_URL 추가
2. Prisma 마이그레이션 실행: npx prisma migrate dev --name init
3. 데이터베이스 스키마 적용 확인
4. 상세 가이드: creator-ai/PRISMA_SETUP_GUIDE.md 참조

## 프로젝트 완료
모든 6개 Wave, 24개 티켓이 성공적으로 완료되었습니다!

### Wave 5 완료 항목
  - ✅ TICKET-015: 재생성 API (6개 테스트 통과)
  - ✅ TICKET-016: 글쓰기 화면 UI (8개 테스트 통과)
  - ✅ TICKET-017: 생성 결과 표시 UI (7개 테스트 통과)
  - ✅ TICKET-020: Instagram Graph API 연동 (10개 테스트 통과)
  - ✅ TICKET-021: Twitter API v2 연동 (8개 테스트 통과)

### Wave 6 완료 항목
  - ✅ TICKET-018: 플랫폼별 에디터 구현 (13개 테스트 통과)
  - ✅ TICKET-019: 승인 프로세스 UI (6개 테스트 통과)
  - ✅ TICKET-022: SNS 계정 연동 UI (6개 테스트 통과)
  - ✅ TICKET-023: 포스팅 완료 처리 (8개 테스트 통과)
  - ✅ TICKET-024: Vercel 배포 가이드 (수동 설정)

### 다음 단계
1. /pm-reviewer 실행 (Wave 6 코드 리뷰)
2. Vercel 배포 (VERCEL_DEPLOYMENT_GUIDE.md 참고)
3. QA 테스트
4. 프로덕션 런칭

## 개발 가이드
### 테스트
```bash
cd creator-ai
npm test
```

### 빌드
```bash
npm run build
```

### 린트
```bash
npx eslint src
```

### Prisma
```bash
# 스키마 검증
npx prisma validate

# 마이그레이션 (DATABASE_URL 필요)
npx prisma migrate dev --name init

# Prisma Studio
npx prisma studio
```

### 개발 서버 실행
```bash
npm run dev
```
