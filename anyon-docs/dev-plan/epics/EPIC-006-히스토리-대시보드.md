# EPIC-006: 히스토리 및 대시보드

**Epic ID:** EPIC-006
**Epic Title:** 히스토리 및 대시보드
**Epic Weight:** 5%
**Epic Description:** 생성 기록 조회, 사용 통계

---

## Epic 개요

### 목표
사용자가 생성한 글의 기록을 조회하고, 어떤 플랫폼에 게시했는지 확인할 수 있는 히스토리 화면과 대시보드를 구현합니다.

### 범위
- 생성된 글 기록 조회 기능
- 플랫폼별 게시 이력 확인
- 카드 형식의 히스토리 UI
- 사용 통계 대시보드 (선택사항)

### 관련 문서
- **PRD:** 사용자 플로우 - 생성된 글 기록 조회, 플랫폼 확인
- **UX:** History Screen (라인 891-949)
- **ERD:** generated_posts, api_usage_logs 테이블

---

## 티켓 목록

### TICKET-025: 히스토리 화면 UI
### TICKET-026: 생성 기록 조회 API
### TICKET-027: 사용 통계 대시보드 (선택사항)

---

## TICKET-025: 히스토리 화면 UI

### 티켓 정보
- **티켓 ID:** TICKET-025
- **타입:** UI
- **우선순위:** High
- **예상 공수:** 4시간
- **담당자:** Frontend Developer

### 설명
사용자가 생성한 글의 기록을 카드 형식으로 보여주는 히스토리 화면을 구현합니다. 각 카드에는 제목, 생성 시간, 게시된 플랫폼 목록이 표시되며, "다시 보기" 버튼을 통해 상세 내용을 확인할 수 있습니다.

### 기술 상세

#### 출력 파일
```
src/app/(dashboard)/history/page.tsx
```

#### UX 참조
- **라인:** 891-949 (History Screen)
- **디자인 요소:**
  - 카드 형식으로 생성 기록 표시
  - 제목, 시간, 플랫폼 목록
  - "다시 보기" 버튼

#### UI 스펙
- **카드 스타일:** border, padding 16px
- **정렬:** 최근 생성 순 (created_at DESC)
- **레이아웃:** 그리드 또는 리스트 형식
- **반응형:** 모바일/태블릿/데스크톱 대응

#### 컴포넌트 구조
```typescript
// src/app/(dashboard)/history/page.tsx
export default function HistoryPage() {
  // 히스토리 데이터 fetch
  // 카드 리스트 렌더링
}

// 필요한 하위 컴포넌트
// - HistoryCard: 개별 히스토리 카드
// - PlatformBadge: 플랫폼 아이콘/배지
// - ViewButton: "다시 보기" 버튼
```

#### 데이터 구조
```typescript
interface HistoryItem {
  id: string;
  topic: string;           // 제목/주제
  platforms: string[];     // 게시된 플랫폼 목록 (instagram, twitter, blog, etc.)
  content: string;         // 생성된 내용
  createdAt: Date;         // 생성 시간
}
```

#### API 연동
- **Endpoint:** `GET /api/history`
- **Query Parameters:**
  - `page`: 페이지 번호 (기본값: 1)
  - `limit`: 페이지당 항목 수 (기본값: 20)
  - `sortBy`: 정렬 기준 (기본값: created_at)
  - `order`: 정렬 순서 (기본값: DESC)

#### 주요 기능
1. **히스토리 목록 표시**
   - 최근 생성 순으로 정렬
   - 무한 스크롤 또는 페이지네이션
   - 로딩 상태 표시

2. **카드 UI**
   - 제목 (topic) 표시
   - 생성 시간 (createdAt) 포맷팅 (예: "2시간 전", "2025-12-29")
   - 플랫폼 배지 아이콘/리스트
   - "다시 보기" 버튼

3. **상세 보기 모달/페이지**
   - "다시 보기" 클릭 시 전체 내용 표시
   - 플랫폼별 생성된 글 구분 표시
   - 복사 기능

4. **빈 상태 처리**
   - 히스토리가 없을 때 안내 메시지
   - "첫 글 생성하기" CTA 버튼

#### 스타일 가이드
```css
/* 카드 스타일 */
.history-card {
  border: 1px solid #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  transition: shadow 0.2s;
}

.history-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* 플랫폼 배지 */
.platform-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}
```

### 수락 기준 (Acceptance Criteria)
- [ ] 히스토리 페이지가 `/history` 경로에서 접근 가능
- [ ] 생성 기록이 카드 형식으로 최근 순 정렬되어 표시됨
- [ ] 각 카드에 제목, 시간, 플랫폼 목록이 정확히 표시됨
- [ ] "다시 보기" 버튼 클릭 시 상세 내용 확인 가능
- [ ] 로딩 상태와 에러 상태가 적절히 처리됨
- [ ] 히스토리가 없을 때 빈 상태 UI가 표시됨
- [ ] 모바일/태블릿/데스크톱에서 반응형으로 동작
- [ ] 무한 스크롤 또는 페이지네이션이 정상 작동

### 테스트 계획
1. **단위 테스트**
   - 카드 컴포넌트 렌더링 테스트
   - 시간 포맷팅 함수 테스트
   - 플랫폼 배지 렌더링 테스트

2. **통합 테스트**
   - API 연동 테스트
   - 페이지네이션/무한 스크롤 테스트
   - "다시 보기" 기능 테스트

3. **E2E 테스트**
   - 히스토리 페이지 접근 및 데이터 로드
   - 카드 클릭 및 상세 보기
   - 빈 상태 표시

### 의존성
- **Blocked by:** TICKET-026 (생성 기록 조회 API)
- **Related:** TICKET-027 (사용 통계 대시보드)

### 참고 사항
- 플랫폼 아이콘은 react-icons 또는 커스텀 SVG 사용
- 시간 포맷팅은 date-fns 또는 dayjs 라이브러리 활용
- 상세 보기는 모달 또는 별도 페이지로 구현 (UX 팀과 협의)

---

## TICKET-026: 생성 기록 조회 API

### 티켓 정보
- **티켓 ID:** TICKET-026
- **타입:** API
- **우선순위:** High
- **예상 공수:** 3시간
- **담당자:** Backend Developer

### 설명
사용자가 생성한 글의 기록을 조회할 수 있는 REST API를 구현합니다. 페이지네이션, 정렬, 필터링 기능을 지원하며, 데이터베이스의 `generated_posts` 테이블에서 데이터를 조회합니다.

### 기술 상세

#### 출력 파일
```
src/app/api/history/route.ts
```

#### API 스펙

**Endpoint:** `GET /api/history`

**Query Parameters:**
```typescript
interface HistoryQueryParams {
  page?: number;        // 페이지 번호 (기본값: 1)
  limit?: number;       // 페이지당 항목 수 (기본값: 20, 최대: 100)
  sortBy?: string;      // 정렬 기준 (기본값: created_at)
  order?: 'ASC' | 'DESC'; // 정렬 순서 (기본값: DESC)
  platform?: string;    // 플랫폼 필터 (선택사항)
  startDate?: string;   // 시작 날짜 (ISO 8601)
  endDate?: string;     // 종료 날짜 (ISO 8601)
}
```

**Response:**
```typescript
interface HistoryResponse {
  success: boolean;
  data: {
    items: HistoryItem[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  };
}

interface HistoryItem {
  id: string;
  topic: string;
  platform: string;      // JSON array stored as string
  content: string;
  createdAt: string;     // ISO 8601 format
}
```

**Error Response:**
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}
```

#### 데이터베이스 스키마
```sql
-- generated_posts 테이블 참조
CREATE TABLE generated_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  topic VARCHAR(255) NOT NULL,
  platform TEXT NOT NULL,        -- JSON array of platforms
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_generated_posts_user_created
  ON generated_posts(user_id, created_at DESC);
CREATE INDEX idx_generated_posts_platform
  ON generated_posts USING GIN(platform);
```

#### 구현 예시
```typescript
// src/app/api/history/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // 1. 인증 확인
    const session = await getServerSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } },
        { status: 401 }
      );
    }

    // 2. Query 파라미터 파싱
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const order = searchParams.get('order') || 'DESC';
    const platform = searchParams.get('platform');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // 3. 쿼리 빌드
    const offset = (page - 1) * limit;
    let query = db
      .selectFrom('generated_posts')
      .where('user_id', '=', session.user.id)
      .select(['id', 'topic', 'platform', 'content', 'created_at']);

    // 플랫폼 필터
    if (platform) {
      query = query.where('platform', 'like', `%${platform}%`);
    }

    // 날짜 필터
    if (startDate) {
      query = query.where('created_at', '>=', new Date(startDate));
    }
    if (endDate) {
      query = query.where('created_at', '<=', new Date(endDate));
    }

    // 정렬
    query = query.orderBy(sortBy as any, order as any);

    // 4. 데이터 조회
    const [items, totalCount] = await Promise.all([
      query.limit(limit).offset(offset).execute(),
      db
        .selectFrom('generated_posts')
        .where('user_id', '=', session.user.id)
        .select(db.fn.count('id').as('count'))
        .executeTakeFirst()
    ]);

    // 5. 응답 생성
    const totalPages = Math.ceil((totalCount?.count || 0) / limit);

    return NextResponse.json({
      success: true,
      data: {
        items: items.map(item => ({
          ...item,
          createdAt: item.created_at.toISOString(),
        })),
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: totalCount?.count || 0,
          itemsPerPage: limit,
        },
      },
    });

  } catch (error) {
    console.error('History API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch history'
        }
      },
      { status: 500 }
    );
  }
}
```

### 수락 기준 (Acceptance Criteria)
- [ ] `GET /api/history` 엔드포인트가 정상 작동
- [ ] 인증되지 않은 요청은 401 에러 반환
- [ ] 사용자의 히스토리만 조회됨 (보안)
- [ ] 페이지네이션이 정확히 작동
- [ ] 정렬 기능 (created_at, topic 등) 정상 작동
- [ ] 플랫폼 필터링 기능 작동
- [ ] 날짜 범위 필터링 기능 작동
- [ ] 응답 형식이 스펙과 일치
- [ ] 에러 처리가 적절히 구현됨
- [ ] API 응답 시간이 1초 이내 (일반적인 경우)

### 테스트 계획
1. **단위 테스트**
   - Query 파라미터 파싱 테스트
   - 페이지네이션 계산 테스트
   - 필터 로직 테스트

2. **통합 테스트**
   - 데이터베이스 쿼리 테스트
   - 인증 미들웨어 테스트
   - 다양한 쿼리 조합 테스트

3. **성능 테스트**
   - 대량 데이터(1000+ 레코드) 조회 성능
   - 인덱스 활용 확인
   - 쿼리 최적화 검증

### 의존성
- **Dependencies:**
  - 데이터베이스 스키마 (generated_posts 테이블)
  - 인증 시스템 (NextAuth)
- **Blocks:** TICKET-025 (히스토리 화면 UI)

### 보안 고려사항
- 사용자는 자신의 히스토리만 조회 가능
- SQL Injection 방지 (파라미터화된 쿼리)
- Rate Limiting 적용 권장
- 민감한 정보 노출 방지

### 참고 사항
- ORM/쿼리 빌더: Kysely, Prisma, Drizzle 등 프로젝트 표준 사용
- 캐싱 전략: Redis를 활용한 캐싱 고려 (선택사항)
- 로깅: 에러 로그 및 성능 모니터링 설정

---

## TICKET-027: 사용 통계 대시보드 (선택사항)

### 티켓 정보
- **티켓 ID:** TICKET-027
- **타입:** UI
- **우선순위:** Low (선택사항)
- **예상 공수:** 6시간
- **담당자:** Frontend Developer

### 설명
사용자의 API 사용량, 생성 통계, 플랫폼별 분포 등을 시각화하여 보여주는 대시보드 페이지를 구현합니다. 차트 라이브러리를 활용하여 직관적인 데이터 시각화를 제공합니다.

### 기술 상세

#### 출력 파일
```
src/app/(dashboard)/dashboard/page.tsx
src/app/api/stats/route.ts (통계 API)
```

#### 대시보드 구성 요소

1. **사용 통계 카드**
   - 총 생성 글 수
   - 이번 달 생성 글 수
   - 총 API 사용량 (토큰)
   - 이번 달 API 비용

2. **플랫폼별 분포 차트**
   - 각 플랫폼별 생성 글 수
   - 파이 차트 또는 막대 차트

3. **생성 추세 그래프**
   - 일별/주별/월별 생성 추세
   - 라인 차트

4. **최근 활동**
   - 최근 5개 생성 기록 미리보기
   - 히스토리 페이지로 링크

#### 데이터 구조
```typescript
interface DashboardStats {
  summary: {
    totalPosts: number;
    monthlyPosts: number;
    totalTokens: number;
    monthlyCost: number;
  };
  platformDistribution: {
    platform: string;
    count: number;
  }[];
  trend: {
    date: string;
    count: number;
  }[];
  recentActivity: HistoryItem[];
}
```

#### API 연동
- **Endpoint:** `GET /api/stats`
- **Response:** DashboardStats

#### 차트 라이브러리
- **추천:** Recharts, Chart.js, Victory
- **선택 기준:**
  - React 호환성
  - TypeScript 지원
  - 커스터마이징 용이성
  - 번들 사이즈

#### 구현 예시
```typescript
// src/app/(dashboard)/dashboard/page.tsx
import { LineChart, PieChart } from '@/components/charts';
import { StatsCard } from '@/components/dashboard/StatsCard';

export default async function DashboardPage() {
  const stats = await fetch('/api/stats').then(r => r.json());

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 통계 카드들 */}
      <StatsCard
        title="총 생성 글"
        value={stats.summary.totalPosts}
        icon={<DocumentIcon />}
      />
      <StatsCard
        title="이번 달 생성"
        value={stats.summary.monthlyPosts}
        icon={<CalendarIcon />}
      />

      {/* 차트들 */}
      <div className="col-span-2">
        <PieChart
          data={stats.platformDistribution}
          title="플랫폼별 분포"
        />
      </div>

      <div className="col-span-4">
        <LineChart
          data={stats.trend}
          title="생성 추세"
        />
      </div>

      {/* 최근 활동 */}
      <div className="col-span-4">
        <RecentActivity items={stats.recentActivity} />
      </div>
    </div>
  );
}
```

#### 통계 API 구현
```typescript
// src/app/api/stats/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { db } from '@/lib/db';

export async function GET() {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 1. 총 통계
  const totalPosts = await db
    .selectFrom('generated_posts')
    .where('user_id', '=', session.user.id)
    .select(db.fn.count('id').as('count'))
    .executeTakeFirst();

  // 2. 이번 달 통계
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const monthlyPosts = await db
    .selectFrom('generated_posts')
    .where('user_id', '=', session.user.id)
    .where('created_at', '>=', monthStart)
    .select(db.fn.count('id').as('count'))
    .executeTakeFirst();

  // 3. 플랫폼별 분포
  const platformDist = await db
    .selectFrom('generated_posts')
    .where('user_id', '=', session.user.id)
    .select(['platform', db.fn.count('id').as('count')])
    .groupBy('platform')
    .execute();

  // 4. 생성 추세 (최근 30일)
  const trend = await db
    .selectFrom('generated_posts')
    .where('user_id', '=', session.user.id)
    .where('created_at', '>=', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    .select([
      db.fn('DATE', ['created_at']).as('date'),
      db.fn.count('id').as('count')
    ])
    .groupBy('date')
    .orderBy('date', 'ASC')
    .execute();

  // 5. API 사용량 (api_usage_logs 테이블 참조)
  const apiUsage = await db
    .selectFrom('api_usage_logs')
    .where('user_id', '=', session.user.id)
    .select([
      db.fn.sum('tokens_used').as('totalTokens'),
      db.fn.sum('cost').as('totalCost')
    ])
    .executeTakeFirst();

  const monthlyApiUsage = await db
    .selectFrom('api_usage_logs')
    .where('user_id', '=', session.user.id)
    .where('created_at', '>=', monthStart)
    .select([
      db.fn.sum('cost').as('monthlyCost')
    ])
    .executeTakeFirst();

  // 6. 최근 활동
  const recentActivity = await db
    .selectFrom('generated_posts')
    .where('user_id', '=', session.user.id)
    .select(['id', 'topic', 'platform', 'created_at'])
    .orderBy('created_at', 'DESC')
    .limit(5)
    .execute();

  return NextResponse.json({
    summary: {
      totalPosts: totalPosts?.count || 0,
      monthlyPosts: monthlyPosts?.count || 0,
      totalTokens: apiUsage?.totalTokens || 0,
      monthlyCost: monthlyApiUsage?.monthlyCost || 0,
    },
    platformDistribution: platformDist,
    trend,
    recentActivity,
  });
}
```

### 수락 기준 (Acceptance Criteria)
- [ ] 대시보드 페이지가 `/dashboard` 경로에서 접근 가능
- [ ] 통계 카드들이 정확한 데이터를 표시
- [ ] 플랫폼별 분포 차트가 정상 렌더링
- [ ] 생성 추세 그래프가 정상 렌더링
- [ ] 최근 활동 섹션이 정상 작동
- [ ] 통계 API가 정확한 데이터 반환
- [ ] 로딩 상태 처리
- [ ] 데이터가 없을 때 빈 상태 UI 표시
- [ ] 반응형 레이아웃 (모바일/태블릿/데스크톱)

### 테스트 계획
1. **단위 테스트**
   - StatsCard 컴포넌트 테스트
   - 차트 컴포넌트 테스트
   - 데이터 계산 로직 테스트

2. **통합 테스트**
   - 통계 API 테스트
   - 다양한 데이터 케이스 테스트
   - 빈 데이터 처리 테스트

3. **시각적 테스트**
   - 차트 렌더링 확인
   - 반응형 레이아웃 확인

### 의존성
- **Dependencies:**
  - TICKET-026 (생성 기록 조회 API)
  - api_usage_logs 테이블 (ERD 참조)
- **Related:** TICKET-025 (히스토리 화면 UI)

### 참고 사항
- 차트 라이브러리 번들 사이즈 최적화 필요
- 대량 데이터 처리 시 서버 사이드 집계 권장
- 실시간 데이터 갱신은 향후 고려 (WebSocket/Polling)
- 캐싱 전략: 통계 데이터는 5분 정도 캐시 가능

---

## Epic 완료 기준

### 필수 기준
- [ ] TICKET-025 완료: 히스토리 화면 UI 구현 및 테스트 통과
- [ ] TICKET-026 완료: 생성 기록 조회 API 구현 및 테스트 통과
- [ ] 사용자가 생성 기록을 조회하고 플랫폼 정보를 확인할 수 있음
- [ ] 모든 E2E 테스트 통과

### 선택사항
- [ ] TICKET-027 완료: 사용 통계 대시보드 구현 (우선순위 낮음)

### 품질 기준
- [ ] 코드 리뷰 완료
- [ ] 단위 테스트 커버리지 80% 이상
- [ ] 성능 테스트 통과 (API 응답 시간 1초 이내)
- [ ] 접근성 기준 준수 (WCAG 2.1 AA)
- [ ] 모바일 반응형 정상 작동

---

## 기술 스택

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **차트:** Recharts / Chart.js (TICKET-027)
- **날짜:** date-fns / dayjs
- **아이콘:** react-icons / lucide-react

### Backend
- **API:** Next.js API Routes
- **Database:** PostgreSQL
- **ORM:** Kysely / Prisma / Drizzle
- **인증:** NextAuth.js

---

## 데이터베이스 스키마

### generated_posts
```sql
CREATE TABLE generated_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  topic VARCHAR(255) NOT NULL,
  platform TEXT NOT NULL,        -- JSON array: ["instagram", "twitter", "blog"]
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_generated_posts_user_created
  ON generated_posts(user_id, created_at DESC);
CREATE INDEX idx_generated_posts_platform
  ON generated_posts USING GIN(platform);
```

### api_usage_logs (TICKET-027)
```sql
CREATE TABLE api_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  api_type VARCHAR(50) NOT NULL,  -- 'openai', 'claude', etc.
  tokens_used INTEGER NOT NULL,
  cost DECIMAL(10, 4) NOT NULL,   -- USD
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_api_usage_logs_user_created
  ON api_usage_logs(user_id, created_at DESC);
```

---

## 참고 자료

### UX 디자인
- History Screen: 라인 891-949
- 카드 레이아웃, 플랫폼 배지, "다시 보기" 버튼

### PRD
- 사용자 플로우: 생성된 글 기록 조회, 플랫폼 확인

### 관련 Epic
- EPIC-001: 사용자 인증 및 프로필 관리
- EPIC-004: AI 글 생성 및 편집
- EPIC-005: 다중 플랫폼 포스팅

---

**작성일:** 2025-12-29
**최종 수정:** 2025-12-29
**Epic 상태:** Ready for Development
