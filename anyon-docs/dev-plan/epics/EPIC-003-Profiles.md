# EPIC-003: 프로필 관리 시스템 (15% 비중)

> 사용자가 여러 페르소나(프로필)를 생성/관리하는 시스템

**참조**: PRD.md 라인 50-53, UX.md 라인 453-510

---

## TICKET-007: Prisma 스키마 작성 및 DB 마이그레이션

**Type**: `database`
**Priority**: P0
**Estimated Effort**: 3시간

### 📋 Description

ERD 기반 Prisma 스키마 작성, 마이그레이션 실행

**참조**: ERD.md 전체, Architecture.md 라인 438-537

### 🎯 Acceptance Criteria

- [x] Prisma 설치 및 초기화
- [x] users, profiles 테이블 스키마 작성
- [x] brain_references, hand_references 테이블 (pgvector 포함)
- [x] generated_posts, sns_accounts, platforms 테이블
- [x] 마이그레이션 실행 성공

### 🔧 Implementation Details

**prisma/schema.prisma**:

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [vector]
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  profiles       Profile[]
  generatedPosts GeneratedPost[]
  snsAccounts    SnsAccount[]

  @@map("users")
}

model Profile {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  name        String   @db.VarChar(100)
  description String?  @db.Text
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  user             User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  brainReferences  BrainReference[]
  handReferences   HandReference[]
  generatedPosts   GeneratedPost[]

  @@index([userId])
  @@map("profiles")
}

model BrainReference {
  id        String                     @id @default(uuid())
  profileId String                     @map("profile_id")
  label     String                     @db.VarChar(100)
  content   String                     @db.Text
  embedding Unsupported("vector(1536)")
  metadata  Json?
  createdAt DateTime                   @default(now()) @map("created_at")

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@map("brain_references")
}

model HandReference {
  id        String                     @id @default(uuid())
  profileId String                     @map("profile_id")
  label     String                     @db.VarChar(100)
  content   String                     @db.Text
  embedding Unsupported("vector(1536)")
  metadata  Json?
  createdAt DateTime                   @default(now()) @map("created_at")

  profile Profile @relation(fields: [profileId], references: [id], onDelete: Cascade)

  @@index([profileId])
  @@map("hand_references")
}

model GeneratedPost {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  profileId String   @map("profile_id")
  topic     String   @db.Text
  platform  String   @db.VarChar(50)
  language  String   @default("ko") @db.VarChar(10)
  content   String   @db.Text
  metadata  Json?
  posted    Boolean  @default(false)
  postedAt  DateTime? @map("posted_at")
  createdAt DateTime @default(now()) @map("created_at")

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  profile Profile @relation(fields: [profileId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([profileId])
  @@index([platform])
  @@index([createdAt(sort: Desc)])
  @@map("generated_posts")
}

model SnsAccount {
  id           String    @id @default(uuid())
  userId       String    @map("user_id")
  platform     String    @db.VarChar(50)
  accountId    String    @map("account_id") @db.VarChar(255)
  accountName  String?   @map("account_name") @db.VarChar(255)
  accessToken  String    @map("access_token") @db.Text
  refreshToken String?   @map("refresh_token") @db.Text
  expiresAt    DateTime? @map("expires_at")
  isActive     Boolean   @default(true) @map("is_active")
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, platform, accountId])
  @@index([userId])
  @@map("sns_accounts")
}

model Platform {
  name           String  @id @db.VarChar(50)
  displayName    String  @map("display_name") @db.VarChar(100)
  charLimit      Int?    @map("char_limit")
  hashtagSupport Boolean @default(true) @map("hashtag_support")
  emojiSupport   Boolean @default(true) @map("emoji_support")
  apiAvailable   Boolean @default(false) @map("api_available")
  guidelines     String? @db.Text

  @@map("platforms")
}
```

### ✅ Validation Commands

```bash
# Prisma Client 생성
npx prisma generate

# 마이그레이션 생성
npx prisma migrate dev --name init

# 마이그레이션 상태 확인
npx prisma migrate status

# Prisma Studio로 데이터 확인
npx prisma studio
```

### 📦 Dependencies

```bash
pnpm add @prisma/client
pnpm add -D prisma
```

### 🔗 Blocked By

- TICKET-002 (Supabase 설정)

---

## TICKET-008: 프로필 CRUD API

**Type**: `api`
**Priority**: P0
**Estimated Effort**: 4시간

### 📋 Description

프로필 생성/조회/수정/삭제 API 구현

**참조**: Architecture.md 라인 345-352

### API Endpoints

- `GET /api/profiles` - 프로필 목록
- `POST /api/profiles` - 프로필 생성
- `GET /api/profiles/:id` - 프로필 조회
- `PUT /api/profiles/:id` - 프로필 수정
- `DELETE /api/profiles/:id` - 프로필 삭제

### 🔗 Blocked By

- TICKET-007 (Prisma 스키마)

---

## TICKET-009: 프로필 관리 UI

**Type**: `ui`
**Priority**: P0
**Estimated Effort**: 4시간

### 📋 Description

프로필 목록, 생성, 수정 화면 구현

**참조**: UX.md 라인 453-510

### 🔗 Blocked By

- TICKET-008 (프로필 API)

---

## 📊 Epic Summary

**Total Tickets**: 3개
**Estimated Effort**: 11시간
**Outputs**: 프로필 CRUD 시스템 완성
