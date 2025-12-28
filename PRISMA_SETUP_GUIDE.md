# Prisma Setup & Migration Guide

**Project**: Creator AI
**Date**: 2025-12-29
**Ticket**: TICKET-003

---

## Overview

This guide will help you set up Prisma and run database migrations to create all 8 tables in your Supabase PostgreSQL database.

**Tables to be created:**
1. `users` - User accounts
2. `profiles` - User personas
3. `brain_references` - Knowledge references (with pgvector embeddings)
4. `hand_references` - Style references (with pgvector embeddings)
5. `generated_posts` - AI-generated content
6. `sns_accounts` - Social media account connections
7. `platforms` - Supported social platforms
8. `api_usage_logs` - API usage tracking

---

## Prerequisites

Before running migrations, you must:

1. **Create a Supabase project** at https://supabase.com
2. **Enable pgvector extension** in your Supabase database
3. **Get your database connection string** from Supabase

---

## Step 1: Create Supabase Project

### 1.1 Sign up / Log in
- Go to https://supabase.com
- Sign up or log in with your account

### 1.2 Create New Project
- Click "New Project"
- Fill in details:
  - **Name**: `creator-ai`
  - **Database Password**: (Create a strong password - save it!)
  - **Region**: Choose closest to you (e.g., Tokyo, Singapore)
- Click "Create new project"
- Wait 2-3 minutes for provisioning

### 1.3 Save Your Credentials
Once created, go to **Project Settings > API**:
- `Project URL`: `https://xxxxxxxxxxxxx.supabase.co`
- `anon public key`: `eyJhbG...` (for client-side)
- `service_role key`: `eyJhbG...` (for server-side, keep secret!)

Go to **Project Settings > Database**:
- Connection string: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxx.supabase.co:5432/postgres`

---

## Step 2: Enable pgvector Extension

Prisma schema uses `vector(1536)` type for OpenAI embeddings. You must enable pgvector in Supabase.

### 2.1 Open SQL Editor
- In Supabase Dashboard, click **SQL Editor** (left sidebar)
- Click "New query"

### 2.2 Run This SQL
```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;
```

### 2.3 Verify
Run this to confirm:
```sql
SELECT * FROM pg_extension WHERE extname = 'vector';
```

You should see one row with `vector` extension.

---

## Step 3: Configure Environment Variables

### 3.1 Copy Template
```bash
cd creator-ai
cp .env.local.template .env.local
```

### 3.2 Edit .env.local
Open `.env.local` and fill in:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...

# Database URL (REQUIRED for Prisma)
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxx.supabase.co:5432/postgres"
```

**IMPORTANT**:
- Replace `[YOUR-PASSWORD]` with the database password you created in Step 1.2
- Replace `xxxxxxxxxxxxx` with your actual project ID
- Keep quotes around `DATABASE_URL`

---

## Step 4: Run Prisma Migrations

### 4.1 Generate Prisma Client
This creates TypeScript types from your schema:
```bash
cd creator-ai
npx prisma generate
```

Expected output:
```
✔ Generated Prisma Client (v5.22.0) to ./node_modules/@prisma/client in 123ms
```

### 4.2 Create Migration Files
```bash
npx prisma migrate dev --name init
```

This will:
1. Connect to your Supabase database
2. Create 8 tables with proper schema
3. Generate migration SQL files in `prisma/migrations/`
4. Apply the migration to your database

Expected output:
```
Environment variables loaded from .env.local
Prisma schema loaded from prisma\schema.prisma
Datasource "db": PostgreSQL database "postgres"

Applying migration `20251229_init`

The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20251229_init/
      └─ migration.sql

✔ Generated Prisma Client (v5.22.0) to ./node_modules/@prisma/client in 89ms
```

### 4.3 Verify Tables Created
Go to Supabase Dashboard > **Table Editor**. You should see 8 new tables:
- users
- profiles
- brain_references
- hand_references
- generated_posts
- sns_accounts
- platforms
- api_usage_logs

---

## Step 5: Seed Platform Data (Optional)

The `platforms` table should be pre-populated with supported social media platforms.

### 5.1 Create Seed File
Create `creator-ai/prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed platforms
  await prisma.platform.createMany({
    data: [
      {
        name: 'twitter',
        displayName: 'Twitter (X)',
        charLimit: 280,
        hashtagSupport: true,
        imageSupport: true,
      },
      {
        name: 'facebook',
        displayName: 'Facebook',
        charLimit: null, // No hard limit
        hashtagSupport: true,
        imageSupport: true,
      },
      {
        name: 'instagram',
        displayName: 'Instagram',
        charLimit: 2200,
        hashtagSupport: true,
        imageSupport: true,
      },
      {
        name: 'linkedin',
        displayName: 'LinkedIn',
        charLimit: 3000,
        hashtagSupport: true,
        imageSupport: true,
      },
      {
        name: 'blog',
        displayName: 'Blog',
        charLimit: null, // No limit
        hashtagSupport: false,
        imageSupport: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Platforms seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### 5.2 Add Seed Script to package.json
```json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

### 5.3 Install ts-node (if not already installed)
```bash
npm install -D ts-node
```

### 5.4 Run Seed
```bash
npx prisma db seed
```

Expected output:
```
✅ Platforms seeded successfully
```

---

## Step 6: Using Prisma in Your App

### 6.1 Import Prisma Client
The singleton client is already set up in `src/lib/prisma.ts`:

```typescript
import { prisma } from '@/lib/prisma';

// Example: Fetch all users
const users = await prisma.user.findMany();

// Example: Create a new profile
const profile = await prisma.profile.create({
  data: {
    userId: 'user-uuid-here',
    name: 'My First Profile',
    description: 'A friendly writing style',
  },
});

// Example: Query with relations
const profileWithRefs = await prisma.profile.findUnique({
  where: { id: 'profile-uuid' },
  include: {
    brainReferences: true,
    handReferences: true,
  },
});
```

### 6.2 TypeScript Autocomplete
Prisma Client is fully typed. You'll get autocomplete for:
- Table names (`prisma.user`, `prisma.profile`, etc.)
- Field names (`user.email`, `profile.name`, etc.)
- Query methods (`findMany`, `create`, `update`, `delete`, etc.)

---

## Step 7: Prisma Studio (Database GUI)

Prisma Studio is a visual database browser.

### 7.1 Open Prisma Studio
```bash
npx prisma studio
```

This opens `http://localhost:5555` in your browser.

### 7.2 Features
- View all tables and data
- Add, edit, delete records visually
- Test queries without writing code
- Useful for debugging

---

## Common Issues & Solutions

### Issue 1: "Environment variable not found: DATABASE_URL"
**Solution**: Make sure `.env.local` exists and contains `DATABASE_URL`

### Issue 2: "P1001: Can't reach database server"
**Solution**:
- Check your internet connection
- Verify `DATABASE_URL` is correct
- Ensure Supabase project is not paused (free tier pauses after inactivity)

### Issue 3: "Error: vector type not recognized"
**Solution**: Enable pgvector extension (see Step 2)

### Issue 4: "Password authentication failed"
**Solution**: Double-check your database password in `DATABASE_URL`

### Issue 5: Migration fails with "relation already exists"
**Solution**:
- Your tables might already exist
- Option 1: Drop all tables manually in Supabase SQL Editor
- Option 2: Use `npx prisma migrate reset` (WARNING: deletes all data!)

---

## Useful Prisma Commands

| Command | Description |
|---------|-------------|
| `npx prisma generate` | Generate Prisma Client from schema |
| `npx prisma migrate dev` | Create and apply new migration |
| `npx prisma migrate deploy` | Apply migrations in production |
| `npx prisma migrate reset` | Reset database (delete all data!) |
| `npx prisma studio` | Open database GUI |
| `npx prisma db push` | Sync schema without creating migration files |
| `npx prisma db seed` | Run seed script |
| `npx prisma format` | Format schema.prisma file |

---

## Next Steps

After successful migration:

1. **Test Database Connection**
   - Create a simple API route to query users
   - Verify Prisma Client works in your Next.js app

2. **Set Up Authentication**
   - Move to TICKET-004 (Supabase Auth integration)
   - Link Supabase Auth users to `users` table

3. **Start Building Features**
   - Wave 2: User profiles and references
   - Wave 3: AI content generation

---

## Additional Resources

- [Prisma Docs](https://www.prisma.io/docs)
- [Supabase Docs](https://supabase.com/docs)
- [pgvector Extension](https://github.com/pgvector/pgvector)
- [Next.js + Prisma Best Practices](https://www.prisma.io/docs/guides/other/troubleshooting-orm/help-articles/nextjs-prisma-client-dev-practices)

---

## Support

If you encounter issues:
1. Check error messages carefully
2. Search Prisma Discord or GitHub Issues
3. Review Supabase logs in Dashboard > Logs
4. Ensure all prerequisites are met

**Status**: Ready for migration ✅
**Blocked by**: Supabase project creation (manual step)
