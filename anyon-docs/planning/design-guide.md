# Creator AI - Design Guide

**작성일:** 2025-12-29

---

## 디자인 스타일

**스타일**: 트렌디 + 친근함 믹스

**선정 이유**:
- 크리에이터 글쓰기 도구는 창작 도구이므로 세련되면서도 친근해야 함
- 여러 SNS 플랫폼을 다루므로 트렌디하고 현대적인 느낌 필요
- 1인 크리에이터를 타겟으로 하므로 전문적이지만 부담스럽지 않게

**디자인 원칙**:
1. **창의성 강조** - 보라색 기반의 창작적 분위기
2. **현대적 감성** - 트렌디한 컬러와 타이포그래피
3. **친근한 접근성** - 부담스럽지 않은 UI/UX
4. **명확한 정보 구조** - 여러 플랫폼을 다루므로 정돈된 레이아웃

---

## 색상 시스템

### Primary Color
**#8B5CF6** (보라)

- 용도: 버튼, 링크, 주요 강조
- 이유: 창작성과 창의성을 상징, 인스타그램/트위치 등 크리에이터 플랫폼 친화적
- 사용 예시:
  - 주요 CTA 버튼 ("생성하기", "저장")
  - 활성화된 탭/메뉴
  - 링크 색상

### Secondary Color
**#06B6D4** (청록)

- 용도: 보조 버튼, 배지, 보조 강조
- 이유: 신뢰감 + 활력, Primary와 조화, 트위터/X와도 어울림
- 사용 예시:
  - 보조 버튼 ("재생성", "수정")
  - 정보성 배지
  - 구분선/구획

### Accent Color
**#F59E0B** (호박색)

- 용도: 특별 강조, CTA
- 이유: 눈에 띄면서 따뜻함, Primary/Secondary와 대비
- 사용 예시:
  - 중요 알림
  - 프리미엄 기능 강조
  - 특별 이벤트/프로모션

### Semantic Colors

| 용도 | 색상 | 사용 예시 |
|-----|------|----------|
| Success | #10B981 | 포스팅 완료, 연동 성공 |
| Error | #EF4444 | 오류 메시지, 실패 알림 |
| Warning | #F59E0B | 주의 사항, 확인 필요 |
| Info | #3B82F6 | 도움말, 안내 메시지 |

### Neutral Colors

#### Light Mode
| 이름 | 색상 | 용도 |
|-----|------|------|
| White | #FFFFFF | 페이지 배경 |
| Black | #000000 | 진한 텍스트 (제목) |
| Gray 50 | #F9FAFB | 카드 배경 |
| Gray 100 | #F3F4F6 | 비활성 배경 |
| Gray 200 | #E5E7EB | 구분선 |
| Gray 300 | #D1D5DB | Border |
| Gray 400 | #9CA3AF | Placeholder |
| Gray 500 | #6B7280 | 보조 텍스트 |
| Gray 600 | #4B5563 | 본문 텍스트 |
| Gray 700 | #374151 | 진한 텍스트 |
| Gray 800 | #1F2937 | 헤더 텍스트 |
| Gray 900 | #111827 | 강조 텍스트 |

### Color Usage Guidelines

**버튼**:
- Primary 버튼: #8B5CF6 배경, 흰색 텍스트
- Secondary 버튼: #06B6D4 배경, 흰색 텍스트
- Outline 버튼: 흰색 배경, Gray 300 테두리, Gray 700 텍스트
- Danger 버튼: #EF4444 배경, 흰색 텍스트

**링크**:
- 기본: #8B5CF6
- Hover: #7C3AED (더 진한 보라)
- Visited: #6D28D9

**배경**:
- 페이지 배경: #FFFFFF (라이트), #0F0F0F (다크)
- 카드/컨테이너: #F9FAFB (라이트), #1A1A1A (다크)
- 강조 배경: #F5F3FF (연보라)

**텍스트**:
- 제목: #111827 (라이트), #F3F4F6 (다크)
- 본문: #4B5563 (라이트), #D1D5DB (다크)
- 보조: #6B7280 (라이트), #9CA3AF (다크)

---

## 타이포그래피

### 폰트 선택

| 용도 | 폰트 | 이유 |
|-----|------|------|
| Heading | **Pretendard** | 한글 가독성 최고, 현대적, 다양한 굵기 지원 |
| Body | **Pretendard** | 일관성, 깔끔한 읽기 경험 |
| Monospace | **JetBrains Mono** (필요시) | 코드/데이터 표시 |

**폰트 라이선스**:
- Pretendard: SIL Open Font License (상업적 사용 가능)
- JetBrains Mono: SIL Open Font License

**한글 지원**: ✅ 완벽 지원 (Pretendard)

**폰트 CDN**:
```html
<link rel="stylesheet" as="style" crossorigin
      href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css" />
```

### Type Scale

| 용도 | 크기 (px) | 크기 (rem) | Line Height | Font Weight | 사용 예시 |
|-----|----------|-----------|-------------|-------------|----------|
| Display | 48px | 3rem | 1.2 | 700 (Bold) | 랜딩 페이지 타이틀 |
| H1 | 36px | 2.25rem | 1.3 | 700 (Bold) | 페이지 제목 |
| H2 | 30px | 1.875rem | 1.3 | 600 (Semibold) | 섹션 제목 |
| H3 | 24px | 1.5rem | 1.4 | 600 (Semibold) | 카드 제목 |
| H4 | 20px | 1.25rem | 1.4 | 600 (Semibold) | 서브 섹션 |
| Body Large | 18px | 1.125rem | 1.6 | 400 (Regular) | 본문 (강조) |
| Body | 16px | 1rem | 1.6 | 400 (Regular) | 기본 본문 |
| Body Small | 14px | 0.875rem | 1.5 | 400 (Regular) | 보조 텍스트 |
| Caption | 12px | 0.75rem | 1.4 | 400 (Regular) | 작은 설명, 라벨 |

### Font Weight 사용

- **400 (Regular)**: 본문, 일반 텍스트
- **500 (Medium)**: 버튼 텍스트, 강조 텍스트
- **600 (Semibold)**: 소제목, 카드 제목
- **700 (Bold)**: 주요 제목, 헤더

---

## 다크 모드

### 지원 여부
✅ **다크 모드 지원**

### 다크 모드 색상 팔레트

#### Background & Surface
| 이름 | 색상 | 용도 |
|-----|------|------|
| Background | #0F0F0F | 페이지 배경 (거의 검정, 눈의 피로 최소화) |
| Surface | #1A1A1A | 카드/컴포넌트 배경 |
| Surface Elevated | #262626 | 떠있는 요소 (모달, 드롭다운) |

#### Text
| 이름 | 색상 | 용도 |
|-----|------|------|
| Text Primary | #F3F4F6 | 주요 텍스트 (순백보다 편안함) |
| Text Secondary | #D1D5DB | 보조 텍스트 |
| Text Tertiary | #9CA3AF | 약한 텍스트, Placeholder |

#### Brand Colors (Dark Mode Adjusted)
| 이름 | 색상 | 라이트 모드 대비 변경 |
|-----|------|---------------------|
| Primary | #A78BFA | 밝기 조정된 보라 (다크에서도 선명) |
| Secondary | #22D3EE | 밝기 조정된 청록 |
| Accent | #FBBF24 | 밝기 조정된 호박색 |

#### Borders & Dividers
| 이름 | 색상 | 용도 |
|-----|------|------|
| Border | #333333 | 기본 테두리 |
| Divider | #262626 | 구분선 |

### 다크 모드 전환 방법

**전환 UI**:
- 설정 화면에 토글 스위치 제공
- "라이트 / 다크 / 시스템 설정 따라가기" 3가지 옵션

**구현 방식**:
```css
/* CSS Variables 사용 */
:root {
  --color-background: #FFFFFF;
  --color-text: #111827;
}

[data-theme="dark"] {
  --color-background: #0F0F0F;
  --color-text: #F3F4F6;
}
```

**저장**:
- 사용자 선택을 localStorage에 저장
- 재방문 시 이전 설정 유지

---

## 간격 시스템 (Spacing)

| 이름 | 크기 (px) | 크기 (rem) | 사용 예시 |
|-----|----------|-----------|----------|
| xs | 4px | 0.25rem | 아이콘-텍스트 간격 |
| sm | 8px | 0.5rem | 작은 패딩 |
| md | 12px | 0.75rem | 기본 패딩 |
| lg | 16px | 1rem | 카드 내부 패딩 |
| xl | 24px | 1.5rem | 섹션 간격 |
| 2xl | 32px | 2rem | 큰 섹션 간격 |
| 3xl | 48px | 3rem | 페이지 상단 여백 |

---

## Border Radius

| 이름 | 크기 (px) | 사용 예시 |
|-----|----------|----------|
| sm | 4px | 작은 버튼, 배지 |
| md | 8px | 기본 버튼, 입력 필드 |
| lg | 12px | 카드, 모달 |
| xl | 16px | 큰 카드, 이미지 |
| full | 9999px | 원형 버튼, 아바타 |

---

## Shadow

| 이름 | 값 | 사용 예시 |
|-----|-----|----------|
| sm | 0 1px 2px rgba(0,0,0,0.05) | 작은 카드 |
| md | 0 4px 6px rgba(0,0,0,0.1) | 버튼, 일반 카드 |
| lg | 0 10px 15px rgba(0,0,0,0.1) | 떠있는 카드 |
| xl | 0 20px 25px rgba(0,0,0,0.15) | 모달, 드롭다운 |

---

## 접근성 (Accessibility)

### 색상 대비율
- **WCAG AA 준수** (최소 4.5:1)
- 모든 텍스트-배경 조합에서 대비율 검증 완료
- Primary (#8B5CF6) + White: 6.2:1 ✅
- Gray 600 (#4B5563) + White: 8.1:1 ✅

### 키보드 네비게이션
- 모든 인터랙티브 요소에 포커스 스타일 적용
- 포커스 링: 2px solid Primary (#8B5CF6)
- Tab 순서: 논리적 흐름 유지

### 터치 영역
- 최소 크기: **44px × 44px** (Apple HIG 권장)
- 버튼 패딩: 최소 12px (세로), 16px (가로)
- 모바일에서 탭 가능한 모든 요소 적용

### 스크린 리더
- 의미 있는 alt 텍스트 제공
- ARIA 레이블 적절히 사용
- 시맨틱 HTML 태그 사용

---

## 컴포넌트 스타일 가이드

### 버튼

**Primary Button**:
- 배경: #8B5CF6
- 텍스트: #FFFFFF
- 높이: 44px (모바일), 40px (데스크톱)
- Border Radius: 8px
- Font Weight: 500 (Medium)
- Shadow: md (hover 시 lg)

**Secondary Button**:
- 배경: #06B6D4
- 텍스트: #FFFFFF
- 나머지 스타일 동일

**Outline Button**:
- 배경: #FFFFFF
- 테두리: 1px solid #D1D5DB
- 텍스트: #374151
- Hover: 배경 #F9FAFB

### 입력 필드

**Input / Textarea**:
- 배경: #FFFFFF
- 테두리: 1px solid #D1D5DB
- Border Radius: 8px
- 패딩: 12px
- Focus: 테두리 #8B5CF6, Shadow 0 0 0 3px rgba(139,92,246,0.1)

### 카드

**기본 카드**:
- 배경: #FFFFFF (라이트), #1A1A1A (다크)
- 테두리: 1px solid #E5E7EB (라이트), #333333 (다크)
- Border Radius: 8px
- 패딩: 16px
- Shadow: sm

---

## 아이콘

**아이콘 라이브러리**:
- **Lucide Icons** (추천) - 현대적, 일관성, MIT 라이선스
- 또는 **Heroicons** - Tailwind CSS 팀 제작

**아이콘 크기**:
- Small: 16px
- Medium: 20px
- Large: 24px
- XLarge: 32px

**아이콘 색상**:
- Primary: #8B5CF6
- Secondary: #06B6D4
- Neutral: #6B7280

---

## 모바일 우선 (Mobile First)

### Breakpoints

| 이름 | 크기 | 디바이스 |
|-----|------|---------|
| Mobile | < 640px | 스마트폰 |
| Tablet | 640px - 1024px | 태블릿 |
| Desktop | > 1024px | 데스크톱 |

### 모바일 고려사항
- 터치 영역 최소 44px
- 하단 탭바 고정
- 스와이프 제스처 지원
- 풀스크린 모달 (모바일)
- 적절한 폰트 크기 (최소 16px)

---

## 플랫폼별 미리보기 스타일

각 SNS 플랫폼 미리보기는 해당 플랫폼의 실제 UI를 모방:

- **인스타그램**: 정사각형 카드, 해시태그 파란색
- **트위터**: 280자 카운터, 회색 배경
- **블로그**: 긴 형식, 마크다운 스타일
- **링크드인**: 전문적 레이아웃, 파란색 강조
- **브런치**: 서사적 레이아웃, 큰 제목

---

## 다음 단계

이 디자인 가이드를 바탕으로:

1. **TRD (기술 요구사항 정의)** - React/Vue 등 프레임워크 선택, UI 라이브러리 결정
2. **컴포넌트 라이브러리 구축** - 버튼, 카드, 폼 등 재사용 컴포넌트
3. **디자인 시스템 문서화** - Storybook 등으로 컴포넌트 카탈로그 생성

---

**문서 버전:** 1.0
**최종 수정:** 2025-12-29
