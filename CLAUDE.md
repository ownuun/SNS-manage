# Creator AI - Claude Code Context

## 프로젝트 개요
- 프로젝트명: Creator AI
- 서비스 유형: 웹 + 모바일 앱
- 시작일: 2025-12-29
- 기술 스택: Next.js 16.x, React 19.x, TypeScript 5.x, Tailwind CSS 4.x

## 프로젝트 진행 상황
- 완료 Wave: 1/6 (16.67%)
- 전체 진행률: 16.67%
- 최근 업데이트: 2025-12-29

## 실행 환경
- Node.js: v18+ (권장)
- Package Manager: npm
- 개발 서버: http://localhost:3000

## 설치된 패키지
### Production
- next: ^16.1.1
- react: ^19.2.3
- react-dom: ^19.2.3

### Development
- typescript: ^5.9.3
- tailwindcss: ^4.1.18
- eslint: ^9.39.2
- jest: ^30.2.0
- @testing-library/react: ^16.3.1

## 알려진 이슈 & 해결책
(아직 없음)

## 수동 작업 필요 (⚠️ 중요)
### TICKET-002: Supabase 설정
1. https://supabase.com 회원가입/로그인
2. 프로젝트 생성 (creator-ai, Tokyo region)
3. pgvector extension 활성화
4. .env.local 파일 생성 (API Keys 복사)

### TICKET-003: Vercel 배포 (선택사항)
1. Git 초기화 및 GitHub 연동
2. Vercel.com에서 프로젝트 생성

## 다음 Wave 준비
- Wave 2: 사용자 인증 및 프로필 관리
- 선행 조건: TICKET-002 (Supabase) 완료 필수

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

### 개발 서버 실행
```bash
npm run dev
```
