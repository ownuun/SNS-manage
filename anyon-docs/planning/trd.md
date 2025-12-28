# Creator AI - TRD (기술 요구사항 정의서)

**작성일:** 2025-12-29

---

## 메타데이터

```yaml
project_name: Creator AI
service_type: 웹 + 모바일 앱
target_market: 글로벌 (한국 + 해외)
scale_tier: MVP/테스트
backend_style: BaaS (간편하게)
monthly_budget: 1-3만원 (MVP), 11-21만원 (성장기)
```

---

## 예산

| 항목 | 내용 |
|-----|------|
| 월 예산 | MVP: 1-3만원 / 성장기: 11-21만원 |
| 예상 MVP 비용 | 1-3만원 (OpenAI API 사용량) |
| 예상 성장기 비용 | 11-21만원 (Supabase Pro + Vercel Pro + OpenAI) |

---

## 기술 선정 원칙

1. **무료로 시작 가능** - MVP 단계에서 최소 비용으로 검증
2. **빠른 개발 속도** - BaaS 활용으로 백엔드 개발 시간 단축
3. **글로벌 확장성** - 한국과 해외 사용자 모두 지원
4. **AI 중심 아키텍처** - 스타일 학습과 콘텐츠 생성에 최적화
5. **오픈소스 활용** - Mixpost/Postiz 기반으로 SNS 연동 기능 재사용

---

## 기술 스택

### Frontend

| 분류 | 기술 | 버전 | 선택 이유 | 대안 |
|-----|-----|------|----------|-----|
| Framework | **Next.js** | 15.x | • PRD 요구사항: 웹 + 모바일 앱 지원<br>• App Router로 최신 React 패턴 지원<br>• SEO 최적화 (크리에이터 서비스에 중요)<br>• Vercel과 완벽한 통합<br>• 2025년 가장 인기있는 React 프레임워크 (Netflix, TikTok 사용)<br>• [GitHub ⭐ 130k+](https://github.com/vercel/next.js) | Remix (웹 표준 중심), SvelteKit (경량) |
| UI Library | **shadcn/ui + Radix UI** | latest | • Design Guide의 보라색 컬러 시스템 쉽게 적용<br>• Tailwind CSS 기반으로 커스텀 자유로움<br>• 컴포넌트 소스를 직접 소유 (vendor lock-in 없음)<br>• 2025년 트렌드 선두 (85.5k GitHub stars)<br>• AI 개발 공간에서 기본 UI 라이브러리로 자리잡음<br>• [공식 사이트](https://ui.shadcn.com/) | MUI (엔터프라이즈), Chakra UI |
| State Management | **Zustand** | 4.x | • 단순하고 가벼움 (2KB)<br>• 프로필/레퍼런스 상태 관리에 적합<br>• Next.js App Router와 호환성 좋음 | Redux Toolkit, Jotai |
| Styling | **Tailwind CSS** | 3.x | • shadcn/ui와 통합<br>• Design Guide의 색상/간격 시스템 구현 용이<br>• 빠른 프로토타이핑 | CSS Modules, Emotion |
| 다국어 | **next-intl** | latest | • Next.js App Router 지원<br>• PRD 요구사항: 한글/영어 다국어 생성 | react-i18next |
| Form Handling | **React Hook Form** | 7.x | • 레퍼런스 등록, 글감 입력 폼 처리<br>• Zod와 통합으로 타입 안전성 | Formik |

**링크:**
- Next.js: https://nextjs.org/
- shadcn/ui: https://ui.shadcn.com/
- Tailwind CSS: https://tailwindcss.com/
- Zustand: https://github.com/pmndrs/zustand

---

### Backend

| 분류 | 기술 | 버전 | 선택 이유 | 대안 |
|-----|-----|------|----------|-----|
| BaaS Platform | **Supabase** | latest | • 무료 tier: 월 50,000 MAU, 500MB DB, 무제한 API<br>• PostgreSQL 기반 (복잡한 관계형 데이터 지원)<br>• PRD 요구사항: 뇌/손 레퍼런스 저장, 프로필 관리<br>• 실시간 구독 기능 (UI 자동 업데이트)<br>• 오픈소스 (vendor lock-in 없음)<br>• 2025년 가장 인기있는 Firebase 대안<br>• [GitHub ⭐ 75k+](https://github.com/supabase/supabase) | Firebase (Google 생태계), Appwrite (자체 호스팅) |
| API Architecture | **REST API** | - | • Supabase 자동 생성 REST API 활용<br>• 단순하고 직관적 | GraphQL (Hasura), tRPC |
| AI Framework | **LangChain** | latest | • PRD 요구사항: 스타일 학습 (뇌/손 분리)<br>• OpenAI API와 쉬운 통합<br>• 프롬프트 템플릿 관리<br>• 벡터 저장소 연동 (레퍼런스 검색) | 직접 OpenAI API 호출 |
| AI Model | **OpenAI GPT-4** | latest | • 뇌/손 레퍼런스 기반 글 생성<br>• 플랫폼별 톤앤매너 최적화<br>• 한글/영어 자연스러운 생성 | Claude 3.5 (Anthropic), Gemini |

**링크:**
- Supabase: https://supabase.com/
- LangChain: https://github.com/langchain-ai/langchain
- OpenAI: https://platform.openai.com/

---

### Database

| 분류 | 기술 | 선택 이유 | 대안 |
|-----|-----|----------|-----|
| Database | **PostgreSQL (via Supabase)** | • 관계형 DB (사용자-프로필-레퍼런스 관계)<br>• JSON 컬럼 지원 (레퍼런스 메타데이터)<br>• Full-text search (레퍼런스 검색)<br>• Supabase에서 자동 관리 | MongoDB, MySQL |
| ORM | **Prisma** | • TypeScript 네이티브<br>• 타입 안전성<br>• 마이그레이션 관리 쉬움 | Drizzle ORM |
| Vector Store | **Supabase pgvector** | • 뇌/손 레퍼런스 임베딩 저장<br>• PostgreSQL 확장으로 통합 관리<br>• 유사 스타일 검색 가능 | Pinecone, Qdrant |

**링크:**
- Prisma: https://www.prisma.io/
- pgvector: https://github.com/pgvector/pgvector

---

### Infrastructure & Deployment

| 분류 | 기술 | 선택 이유 | 대안 |
|-----|-----|----------|-----|
| Hosting | **Vercel** | • Next.js 제작사 (완벽한 호환성)<br>• 무료 tier: 100GB 대역폭, 10만 서버리스 호출<br>• Git push → 자동 배포<br>• 엣지 네트워크 (글로벌 빠른 응답)<br>• Preview 배포 자동 생성 | Railway, Render, Netlify |
| CDN | **Vercel Edge Network** | • Vercel 기본 제공<br>• 전 세계 빠른 콘텐츠 전송 | Cloudflare |
| File Storage | **Supabase Storage** | • 레퍼런스 이미지 저장 (향후)<br>• 무료 tier: 1GB<br>• CDN 자동 연결 | Cloudinary, AWS S3 |
| Environment Variables | **Vercel Environment Variables** | • Vercel 대시보드에서 관리<br>• Preview/Production 환경 분리 | - |
| CI/CD | **Vercel 자동 배포** | • GitHub 연동 시 자동 배포<br>• PR마다 preview 환경 생성 | GitHub Actions |

**링크:**
- Vercel: https://vercel.com/
- Supabase Storage: https://supabase.com/storage

---

## 추가 서비스

### 인증 (Authentication)

| 항목 | 선택 | 무료 tier | 비용 |
|-----|-----|----------|-----|
| 서비스 | **Supabase Auth** | 월 50,000 MAU | 무료 (tier 내) |
| 지원 로그인 | • 이메일/비밀번호<br>• 구글 OAuth<br>• 카카오 OAuth (향후) | - | - |

### SNS API 연동

| 플랫폼 | API | 기능 | 비용 |
|-------|-----|------|-----|
| 인스타그램 | Instagram Graph API | 포스팅, 계정 연동 | 무료 (Meta) |
| 트위터/X | Twitter API v2 | 포스팅 (연동 가능 시) | Basic: $100/월 |
| 블로그 | - | 복사 버튼 제공 | 무료 |
| 링크드인 | LinkedIn API | 포스팅 | 무료 |
| 브런치 | - | 복사 버튼 제공 | 무료 |

**참고:** PRD에서 Mixpost/Postiz 오픈소스 기반 개발 계획
- Mixpost: https://github.com/inovector/mixpost
- Postiz: https://github.com/gitroomhq/postiz-app

### AI API

| 항목 | 서비스 | 예상 비용 |
|-----|-------|----------|
| 텍스트 생성 | OpenAI GPT-4 | • Input: $0.03/1K tokens<br>• Output: $0.06/1K tokens<br>• 월 예상: 1-3만원 (MVP) |
| 임베딩 | OpenAI text-embedding-3-small | $0.02/1M tokens (저렴) |

### 모니터링 & 분석

| 항목 | 서비스 | 무료 tier | 비용 |
|-----|-------|----------|-----|
| 에러 추적 | **Sentry** | 월 5,000 이벤트 | 무료 (tier 내) |
| 분석 | **Vercel Analytics** | 무제한 (Hobby) | 무료 |

---

## 비용 예측

### MVP (0-100 사용자)

| 서비스 | 월 비용 | 설명 |
|-------|--------|------|
| Supabase | **₩0** | 무료 tier (50,000 MAU) |
| Vercel | **₩0** | Hobby tier |
| OpenAI API | **₩10,000 - 30,000** | 사용자당 10-20회 생성 가정 |
| 도메인 | **₩15,000/년** | .com 도메인 (선택사항) |
| **총 예상** | **₩10,000 - 30,000/월** | AI 사용량에 따라 변동 |

### 성장기 (100-1,000 사용자)

| 서비스 | 월 비용 | 설명 |
|-------|--------|------|
| Supabase Pro | **₩33,000** | $25/월 (100,000 MAU, 8GB DB) |
| Vercel Pro | **₩26,000** | $20/월 (더 많은 대역폭) |
| OpenAI API | **₩50,000 - 150,000** | 사용자 증가에 따라 |
| Twitter API | **₩130,000** | $100/월 (Basic tier) |
| **총 예상** | **₩110,000 - 210,000/월** | - |

### 확장기 (1,000+ 사용자)

| 서비스 | 월 비용 | 설명 |
|-------|--------|------|
| Supabase Team | **₩33,000 + 사용량** | 종량제 추가 |
| Vercel Pro | **₩26,000 + 사용량** | 종량제 추가 |
| OpenAI API | **₩200,000+** | 대량 할인 협상 가능 |
| **총 예상** | **₩300,000+/월** | 사용자 증가 시 수익화 필요 |

---

## 개발 환경

### 필수 도구

```bash
# Node.js
node >= 18.17.0

# 패키지 매니저
pnpm (추천) or npm

# 버전 관리
git
```

### 프로젝트 초기 설정

```bash
# Next.js 프로젝트 생성
npx create-next-app@latest creator-ai \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

# 필수 패키지 설치
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
pnpm add zustand react-hook-form @hookform/resolvers zod
pnpm add langchain openai
pnpm add @prisma/client
pnpm add next-intl

# 개발 의존성
pnpm add -D prisma @types/node
pnpm add -D shadcn-ui (via npx shadcn-ui@latest init)
```

### 환경 변수 (.env.local)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI
OPENAI_API_KEY=your_openai_key

# SNS API Keys (추후 추가)
INSTAGRAM_CLIENT_ID=
INSTAGRAM_CLIENT_SECRET=
TWITTER_API_KEY=
LINKEDIN_CLIENT_ID=
```

---

## 아키텍처 개요

### 데이터 흐름

```
사용자 입력 (글감)
    ↓
Next.js Frontend (shadcn/ui)
    ↓
Supabase Database
    ↓ (뇌/손 레퍼런스 조회)
LangChain + OpenAI GPT-4
    ↓ (플랫폼별 생성)
생성된 글 (인스타/트위터/블로그...)
    ↓
SNS API 연동 (포스팅)
```

### 폴더 구조

```
creator-ai/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # 인증 관련 페이지
│   │   ├── (dashboard)/       # 메인 대시보드
│   │   ├── profiles/          # 프로필 관리
│   │   ├── write/             # 글쓰기
│   │   └── api/               # API Routes
│   ├── components/            # 재사용 컴포넌트
│   │   ├── ui/                # shadcn/ui 컴포넌트
│   │   └── features/          # 기능별 컴포넌트
│   ├── lib/                   # 유틸리티
│   │   ├── supabase/          # Supabase 클라이언트
│   │   ├── langchain/         # AI 로직
│   │   └── sns/               # SNS API 연동
│   ├── store/                 # Zustand 스토어
│   └── types/                 # TypeScript 타입
├── prisma/
│   └── schema.prisma          # DB 스키마
└── public/
```

---

## 다음 단계 준비

이 TRD를 바탕으로 다음 워크플로우에서:

1. **Architecture 설계**
   - 데이터베이스 스키마 (사용자, 프로필, 레퍼런스, 생성 기록)
   - API 엔드포인트 설계
   - AI 프롬프트 파이프라인

2. **ERD 작성**
   - 사용자 ↔ 프로필 (1:N)
   - 프로필 ↔ 뇌 레퍼런스 (1:N)
   - 프로필 ↔ 손 레퍼런스 (1:N)
   - 사용자 ↔ 생성 기록 (1:N)

---

## 참고 자료

### 공식 문서
- Next.js: https://nextjs.org/docs
- Supabase: https://supabase.com/docs
- shadcn/ui: https://ui.shadcn.com/docs
- LangChain: https://js.langchain.com/docs
- OpenAI: https://platform.openai.com/docs

### 학습 자료
- Next.js 튜토리얼: https://nextjs.org/learn
- Supabase 튜토리얼: https://supabase.com/docs/guides/getting-started
- LangChain 예제: https://github.com/langchain-ai/langchainjs

### 커뮤니티
- Next.js Discord: https://nextjs.org/discord
- Supabase Discord: https://discord.supabase.com/

---

**문서 버전:** 1.0
**최종 수정:** 2025-12-29

---

## Sources (기술 조사 출처)

**Frontend 프레임워크:**
- [Next.js vs Remix vs SvelteKit - The 2025 Framework Battle | NxCode](https://www.nxcode.io/resources/news/nextjs-vs-remix-vs-sveltekit-2025-comparison)
- [2025년 프론트엔드 프레임워크 대결 | Leapcell](https://leapcell.io/blog/ko/2025nyeon-peu-ronteu-endeu-peu-re-i-meu-wok-dae-gyeol-next-js-nuxt-js-sveltekit-astro)

**BaaS 서비스:**
- [Top 10 Firebase Alternatives in 2025 | Back4App](https://blog.back4app.com/firebase-alternatives/)
- [Appwrite vs Supabase | Appwrite](https://appwrite.io/blog/post/appwrite-compared-to-supabase)
- [Choosing the right backend as a service tool in 2025 | Appwrite](https://appwrite.io/blog/post/choosing-the-right-baas-in-2025)

**UI 라이브러리:**
- [React UI libraries in 2025 | Makers' Den](https://makersden.io/blog/react-ui-libs-2025-comparing-shadcn-radix-mantine-mui-chakra)
- [Best 19 React UI Component Libraries in 2025 | Prismic](https://prismic.io/blog/react-component-libraries)

**호스팅:**
- [Heroku vs Render vs Vercel vs Fly.io vs Railway | BoltOps](https://blog.boltops.com/2025/05/01/heroku-vs-render-vs-vercel-vs-fly-io-vs-railway-meet-blossom-an-alternative/)
- [Railway Pricing](https://railway.com/pricing)

**결제 서비스:**
- [Stripe 없이 살아남기 | 매쉬업벤처스](https://www.mashupventures.co/contents/global-payment-solutions-for-saas-startups)
- [2025 글로벌 결제 트렌드 | PortOne](https://blog.portone.io/opi_2025-trend/)
