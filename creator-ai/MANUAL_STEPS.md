# Supabase Setup - Manual Steps Required

This guide will walk you through the manual steps required to complete the Supabase integration for Creator AI.

## Prerequisites

- A modern web browser
- A valid email address
- Internet connection

---

## Step 1: Create Supabase Account and Project

### 1.1 Sign Up / Log In

1. Visit [https://app.supabase.com](https://app.supabase.com)
2. Click "Sign in" or "Start your project"
3. Sign up using:
   - GitHub account (recommended), or
   - Email and password

### 1.2 Create New Organization (if first time)

1. After logging in, you'll be prompted to create an organization
2. Enter your organization name (e.g., "Personal" or your company name)
3. Click "Create organization"

### 1.3 Create New Project

1. Click "New project" button
2. Fill in the project details:
   - **Name**: `creator-ai`
   - **Database Password**: Generate a strong password (SAVE THIS!)
     - Click the "Generate a password" button, or
     - Use your own strong password (minimum 12 characters)
     - **IMPORTANT**: Save this password in a secure location (password manager recommended)
   - **Region**: Select the closest region to your users
     - **Recommended**: `Northeast Asia (Seoul)` or `Northeast Asia (Tokyo)`
     - Alternative: `Southeast Asia (Singapore)`
   - **Pricing Plan**: Free (sufficient for development)
3. Click "Create new project"
4. Wait approximately 2-3 minutes for the project to be provisioned

---

## Step 2: Enable pgvector Extension

The pgvector extension is required for AI embedding functionality.

1. Once your project is ready, navigate to **SQL Editor** in the left sidebar
2. Click "New query" or use the query editor
3. Copy and paste the following SQL command:

```sql
-- Enable pgvector extension for AI embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify installation
SELECT * FROM pg_extension WHERE extname = 'vector';
```

4. Click "Run" or press `Ctrl/Cmd + Enter`
5. You should see a success message confirming the extension is installed

---

## Step 3: Configure Authentication

### 3.1 Enable Email/Password Authentication

1. Navigate to **Authentication** → **Providers** in the left sidebar
2. Find "Email" in the providers list
3. Ensure the toggle is **ON** (enabled by default)
4. Optional settings:
   - **Confirm email**: Toggle ON if you want email verification (recommended for production)
   - **Secure email change**: Toggle ON (recommended)
   - **Secure password change**: Toggle ON (recommended)
5. Click "Save" if you made any changes

### 3.2 Configure Email Templates (Optional)

1. Navigate to **Authentication** → **Email Templates**
2. Customize the following templates if desired:
   - Confirm signup
   - Invite user
   - Magic Link
   - Change Email Address
   - Reset Password

---

## Step 4: Create Storage Buckets

Storage buckets are used for storing user-uploaded files (profile images, etc.).

### 4.1 Create Profile Images Bucket

1. Navigate to **Storage** in the left sidebar
2. Click "Create a new bucket"
3. Fill in the bucket details:
   - **Name**: `avatars`
   - **Public bucket**: Toggle **ON** (allows public read access to profile images)
   - **File size limit**: 5 MB (recommended for profile images)
   - **Allowed MIME types**: `image/png,image/jpeg,image/jpg,image/webp` (optional)
4. Click "Create bucket"

### 4.2 Set Up Storage Policies (Optional but Recommended)

After creating the bucket, set up Row Level Security (RLS) policies:

1. Click on the `avatars` bucket
2. Navigate to **Policies** tab
3. Click "New Policy"
4. Create the following policies:

**Policy 1: Public Read Access**
```sql
-- Allow anyone to read avatar images
CREATE POLICY "Public Avatar Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );
```

**Policy 2: Authenticated Upload**
```sql
-- Allow authenticated users to upload their own avatars
CREATE POLICY "User Avatar Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

**Policy 3: User Can Update Own Avatar**
```sql
-- Allow users to update their own avatars
CREATE POLICY "User Avatar Update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

**Policy 4: User Can Delete Own Avatar**
```sql
-- Allow users to delete their own avatars
CREATE POLICY "User Avatar Delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

---

## Step 5: Get API Keys

1. Navigate to **Settings** → **API** in the left sidebar
2. You'll find the following important values:

   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **API Keys**:
     - `anon` `public` key (safe to use in browser)
     - `service_role` key (NEVER expose to browser - server-side only)

3. **IMPORTANT**: Keep these values secure and ready for the next step

---

## Step 6: Configure Environment Variables

### 6.1 Create .env.local File

1. In your project root directory (`creator-ai/`), create a new file named `.env.local`
2. Copy the contents from `.env.local.template`
3. Replace the placeholder values with your actual Supabase credentials:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key_here

# Optional: Only needed for admin operations
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

4. Save the file

### 6.2 Verify Environment Variables

**IMPORTANT**:
- The `.env.local` file should **NEVER** be committed to version control
- It's already listed in `.gitignore`
- Never share your API keys publicly

---

## Step 7: Create Database Tables (Profiles)

### 7.1 Create Profiles Table

1. Navigate to **SQL Editor** in Supabase
2. Click "New query"
3. Copy and paste the following SQL:

```sql
-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,

  CONSTRAINT username_length CHECK (char_length(username) >= 3)
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING ( true );

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING ( auth.uid() = id );

-- Create function to handle updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

4. Click "Run" or press `Ctrl/Cmd + Enter`
5. Verify the table was created successfully

---

## Step 8: Test the Integration

### 8.1 Start Development Server

```bash
cd creator-ai
npm run dev
```

### 8.2 Verify No Errors

1. Open your browser to [http://localhost:3000](http://localhost:3000)
2. Check the browser console (F12) for any Supabase-related errors
3. Check the terminal for any server-side errors

### 8.3 Test Supabase Connection (Optional)

Create a test page to verify the connection:

1. Create `src/app/test-supabase/page.tsx`:

```tsx
'use client'

import { supabase } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function TestSupabase() {
  const [status, setStatus] = useState('Testing connection...')

  useEffect(() => {
    async function testConnection() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('count')
          .limit(1)

        if (error) throw error
        setStatus('✓ Supabase connection successful!')
      } catch (error) {
        setStatus(`✗ Connection failed: ${error}`)
      }
    }
    testConnection()
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
      <p className="text-lg">{status}</p>
    </div>
  )
}
```

2. Visit [http://localhost:3000/test-supabase](http://localhost:3000/test-supabase)
3. You should see "Supabase connection successful!"

---

## Step 9: Update Database Types (Optional but Recommended)

After creating your database schema, regenerate TypeScript types:

### 9.1 Install Supabase CLI

```bash
npm install -g supabase
```

### 9.2 Login to Supabase

```bash
supabase login
```

### 9.3 Generate Types

```bash
supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/supabase.ts
```

Replace `YOUR_PROJECT_ID` with your actual project ID (found in Supabase dashboard URL).

---

## Troubleshooting

### Error: "Missing Supabase environment variables"

- Ensure `.env.local` file exists in the project root
- Verify the variable names are correct (with `NEXT_PUBLIC_` prefix)
- Restart the development server after creating/modifying `.env.local`

### Error: "relation 'profiles' does not exist"

- Make sure you ran the SQL query to create the profiles table (Step 7)
- Verify the table exists in **Database** → **Tables** in Supabase dashboard

### Error: "new row violates row-level security policy"

- Ensure RLS policies are created correctly (Step 7)
- Check that the user is authenticated before trying to insert/update data

### Connection timeout or network errors

- Verify your internet connection
- Check if your Supabase project is running (green status in dashboard)
- Ensure your project URL is correct in `.env.local`

---

## Next Steps

After completing these manual steps, you can proceed to:

1. **Wave 2**: User Authentication UI (Login/Signup pages)
2. **Wave 3**: User Profile Management
3. **Wave 4**: AI Content Generation Features

---

## Security Best Practices

1. **Never commit `.env.local`** to version control
2. **Never share your `service_role` key** - it has admin access
3. **Always use RLS policies** to secure your data
4. **Use HTTPS** in production (automatic with Vercel/Netlify)
5. **Rotate your API keys** if they're ever exposed
6. **Enable email confirmation** in production
7. **Use strong database passwords** (auto-generated recommended)

---

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Helpers for Next.js](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Storage Guide](https://supabase.com/docs/guides/storage)
- [pgvector Documentation](https://github.com/pgvector/pgvector)

---

## Questions or Issues?

If you encounter any issues during setup:

1. Check the Supabase dashboard for project status
2. Review the browser console and server logs for errors
3. Consult the Supabase documentation
4. Visit the [Supabase Discord community](https://discord.supabase.com)

---

**Status**: Setup guide complete. Follow steps 1-8 to complete the Supabase integration.
