# EPIC-007: UI/UX 개선 및 반응형 디자인 (5% 비중)

> shadcn/ui 컴포넌트, 다크모드, 반응형 레이아웃

**참조**: Design-Guide.md 전체

---

## TICKET-019: shadcn/ui 컴포넌트 라이브러리 구축

**Type**: `ui`
**Priority**: P2
**Estimated Effort**: 4시간

### 📋 Description

재사용 가능한 UI 컴포넌트 구축

**필요한 컴포넌트**:
- Button, Input, Label
- Card, Dialog, Dropdown
- Toast (알림)
- Loading Spinner

### 🔗 Blocked By

- TICKET-001 (Next.js 설정)

---

## TICKET-020: 다크모드 구현

**Type**: `ui`
**Priority**: P2
**Estimated Effort**: 3시간

### 📋 Description

라이트/다크 모드 전환 기능

**참조**: Design-Guide.md 라인 153-210

### Implementation

**src/components/theme-provider.tsx**:

```typescript
'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  )
}
```

### 📦 Dependencies

```bash
pnpm add next-themes
```

### 🔗 Blocked By

- TICKET-019 (shadcn/ui)

---

## TICKET-021: 반응형 레이아웃 최적화

**Type**: `ui`
**Priority**: P2
**Estimated Effort**: 3시간

### 📋 Description

모바일/태블릿/데스크톱 반응형 디자인

**참조**: Design-Guide.md 라인 337-353

### 🔗 Blocked By

- TICKET-019

---

## 📊 Epic Summary

**Total Tickets**: 3개
**Estimated Effort**: 10시간
**Outputs**: UI 컴포넌트 라이브러리, 다크모드, 반응형
