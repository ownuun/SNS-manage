# Deployment Guide - Creator AI

This guide walks you through deploying Creator AI to Vercel with automated CI/CD.

## Prerequisites

- GitHub account
- Vercel account (sign up at https://vercel.com)
- Git installed locally
- All environment variables ready (from Supabase setup)

## Step 1: Create GitHub Repository

### 1.1 Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `creator-ai` (or your preferred name)
3. Description: "Creator AI - AI-powered content creation platform"
4. Visibility: **Private** (recommended) or Public
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### 1.2 Push to GitHub

After creating the repository, run these commands in your terminal:

```bash
cd "C:\Users\t6220\OneDrive\바탕 화면\test"

# Verify Git status
git status

# Add all files
git add .

# Commit
git commit -m "feat: Initial Creator AI setup with CI/CD configuration"

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/creator-ai.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Note**: Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 2: Connect Vercel to GitHub

### 2.1 Sign in to Vercel

1. Go to https://vercel.com
2. Click "Sign Up" or "Log In"
3. Choose "Continue with GitHub"
4. Authorize Vercel to access your GitHub account

### 2.2 Import Project

1. On Vercel Dashboard, click "Add New..." → "Project"
2. Find your `creator-ai` repository in the list
3. Click "Import"

### 2.3 Configure Project

**Framework Preset**: Next.js (should be auto-detected)

**Root Directory**: `creator-ai`

**Build Settings**:
- Build Command: `npm run build` (auto-detected)
- Output Directory: `.next` (auto-detected)
- Install Command: `npm install` (auto-detected)

**Environment Variables**: Click "Add" to add the following variables:

```
DATABASE_URL=your_supabase_database_url
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NODE_ENV=production
```

**Important**:
- Get these values from Supabase Dashboard → Settings → API
- `DATABASE_URL`: Settings → Database → Connection String (URI)
- For `NEXT_PUBLIC_APP_URL`, you can update this after deployment with your actual Vercel URL

### 2.4 Deploy

1. Click "Deploy"
2. Wait for deployment to complete (2-5 minutes)
3. Your app will be live at `https://your-project-name.vercel.app`

## Step 3: Configure Automatic Deployments

Vercel automatically configures:

### Production Deployments
- **Trigger**: Push to `main` branch
- **URL**: `https://your-project.vercel.app`
- **Environment**: Production environment variables

### Preview Deployments
- **Trigger**: Push to any other branch or Pull Request
- **URL**: Unique preview URL for each PR
- **Environment**: Preview environment variables

### GitHub Actions CI
- Automatically runs on push and PR
- Runs: Lint → Test → Build
- Status checks appear on PRs

## Step 4: Update Environment Variables

### 4.1 Update App URL

After first deployment:

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Find `NEXT_PUBLIC_APP_URL`
3. Update with your actual Vercel URL: `https://your-project.vercel.app`
4. Click "Save"
5. Redeploy: Go to Deployments → Latest deployment → "..." → "Redeploy"

### 4.2 Environment Variable Scopes

For each environment variable, you can set scope:

- **Production**: Used for main branch deployments
- **Preview**: Used for PR/branch deployments
- **Development**: Used for local development (optional)

Recommended setup:
- Database credentials: Production + Preview (same database)
- API keys: Production + Preview
- `NODE_ENV`: Production only (set to "production")

## Step 5: Configure Domain (Optional)

### 5.1 Add Custom Domain

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Click "Add"
3. Enter your domain: `creatorai.com` (example)
4. Click "Add"

### 5.2 Configure DNS

Vercel will provide DNS records. Add these to your domain registrar:

**Option A - CNAME Record (Recommended)**:
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

**Option B - A Record**:
```
Type: A
Name: @
Value: 76.76.21.21
```

DNS propagation takes 24-48 hours.

### 5.3 Update Environment Variables

After domain is active, update:

```
NEXT_PUBLIC_APP_URL=https://creatorai.com
```

## Step 6: Verify Deployment

### 6.1 Check Production Site

1. Visit your Vercel URL
2. Test main functionality:
   - Homepage loads correctly
   - Navigation works
   - Styles are applied (Tailwind CSS)

### 6.2 Check Build Logs

1. Go to Vercel Dashboard → Deployments
2. Click on latest deployment
3. Review build logs for errors
4. Check function logs (if any API routes exist)

### 6.3 Test CI/CD Pipeline

1. Create a new branch locally:
   ```bash
   git checkout -b test-deployment
   ```

2. Make a small change (e.g., update README)

3. Commit and push:
   ```bash
   git add .
   git commit -m "test: Verify CI/CD pipeline"
   git push origin test-deployment
   ```

4. Check GitHub Actions:
   - Go to GitHub → Your Repo → Actions
   - Verify CI workflow runs successfully

5. Create Pull Request:
   - Go to GitHub → Pull Requests → New PR
   - Verify Vercel preview deployment appears
   - Check preview URL works

## Step 7: Deployment Best Practices

### 7.1 Branch Strategy

```
main (production)
  ├── develop (staging/preview)
  └── feature/* (feature branches)
```

**Workflow**:
1. Create feature branch from `develop`
2. Work on feature
3. Create PR to `develop` (triggers preview)
4. After review, merge to `develop`
5. When ready for production, create PR from `develop` to `main`
6. Merge to `main` triggers production deployment

### 7.2 Environment Variables Management

**Never commit sensitive data**:
- Keep `.env.local` in `.gitignore`
- Store secrets in Vercel dashboard only
- Use different keys for production vs preview if needed

### 7.3 Monitoring

**Set up monitoring**:
1. Vercel Analytics (free tier):
   - Dashboard → Your Project → Analytics
   - Enable Web Analytics

2. Error tracking:
   - Consider Sentry integration
   - Monitor Vercel function logs

### 7.4 Build Optimization

The project is already configured with:
- SWC minification
- Console removal in production
- Image optimization (AVIF/WebP)
- CSS optimization
- Compression enabled

**Monitor build times**:
- Target: Under 2 minutes
- Check Vercel dashboard for build duration
- Optimize if builds exceed 5 minutes

## Troubleshooting

### Build Fails

**Check**:
1. Build logs in Vercel dashboard
2. Ensure all dependencies are in `package.json`
3. Verify Node.js version compatibility (18.x)
4. Check environment variables are set

**Common fixes**:
```bash
# Locally test build
cd creator-ai
npm run build

# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Environment Variables Not Working

**Check**:
1. Variable names match exactly (case-sensitive)
2. Variables are set for correct environment (Production/Preview)
3. Redeploy after changing variables

**Force redeploy**:
1. Vercel Dashboard → Deployments
2. Latest deployment → "..." → "Redeploy"

### Preview Deployments Not Created

**Check**:
1. Vercel GitHub integration is installed
2. Repository has correct access permissions
3. Branch is pushed to GitHub

**Reconnect GitHub**:
1. Vercel Dashboard → Settings → Git
2. Disconnect and reconnect repository

### Domain Not Working

**Check**:
1. DNS records are correct
2. Wait 24-48 hours for propagation
3. Use DNS checker: https://dnschecker.org

**Force SSL**:
1. Vercel automatically provisions SSL certificates
2. Wait up to 24 hours for certificate

## Next Steps

After successful deployment:

1. **Security**:
   - Enable Vercel Security headers
   - Set up DDoS protection (Enterprise)
   - Configure CORS if needed

2. **Performance**:
   - Enable Edge Functions (if needed)
   - Set up CDN caching rules
   - Monitor Web Vitals

3. **Monitoring**:
   - Set up Vercel Analytics
   - Configure deployment notifications (Slack/Discord)
   - Monitor error rates

4. **Development**:
   - Set up staging environment
   - Configure preview environments for team
   - Document deployment process for team

## Support Resources

- Vercel Documentation: https://vercel.com/docs
- Next.js Deployment: https://nextjs.org/docs/deployment
- GitHub Actions: https://docs.github.com/actions
- Vercel Support: https://vercel.com/support

---

**Deployment Status**: Ready for manual setup
**Last Updated**: 2025-12-29
**Version**: 1.0.0
