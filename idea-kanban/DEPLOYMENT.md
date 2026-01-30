# Deployment Guide - Vercel

Complete guide for deploying the Idea Kanban Board to Vercel.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Local Production Build Testing](#local-production-build-testing)
- [GitHub Setup](#github-setup)
- [Vercel Setup](#vercel-setup)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Post-Deployment Verification](#post-deployment-verification)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

1. **Vercel Account** - Free account at [vercel.com](https://vercel.com)
2. **GitHub Account** - For pushing code (Vercel integrates with GitHub)
3. **Node.js 18+** - For building locally
4. **Supabase Project** - With database schema initialized
5. **Vercel CLI** (optional) - For manual deployments

### Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

---

## Local Production Build Testing

Before deploying to Vercel, test the production build locally:

### 1. Build the Project

```bash
npm run build
```

Expected output:
```
vite v7.2.4 building for production...
✓ 123 modules transformed
dist/index.html          0.45 kB │ gzip: 0.30 kB
dist/assets/index-XXX.js   150 kB │ gzip: 45 kB
dist/assets/index-XXX.css   45 kB │ gzip: 8 kB
✓ built in 5.23s
```

### 2. Preview Production Build

```bash
npm run preview
```

This starts a local server showing exactly what will be deployed. Visit `http://localhost:4173` and test:

- **Board Loading**: All 7 columns load with ideas
- **Drag & Drop**: Move ideas between columns
- **Create Idea**: Use Cmd/Ctrl + N shortcut
- **Detail View**: Click an idea to view full details
- **Export**: Export to JSON and CSV
- **Search**: Use Cmd/Ctrl + K (if implemented)
- **Keyboard Shortcuts**: All shortcuts work

### 3. Check Console for Errors

Open DevTools (F12) and check the Console tab:

```javascript
// Should see NO errors like:
// ❌ Uncaught TypeError: Cannot read property 'X' of undefined
// ❌ VITE_SUPABASE_URL is not defined

// Should see clean logs (if any)
```

### 4. Verify Environment Variables

The build MUST not include sensitive credentials:

```bash
# Check that dist files don't contain actual secrets
grep -r "your-supabase-url" dist/
grep -r "your-supabase-key" dist/

# Should return nothing
```

---

## GitHub Setup

### 1. Initialize Git Repository (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: Idea Kanban Board"
```

### 2. Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name: `idea-kanban`
3. Description: "Personal Idea Kanban Board"
4. Visibility: Private (recommended)
5. Create repository

### 3. Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/idea-kanban.git
git branch -M main
git push -u origin main
```

### 4. Verify Push

```bash
git remote -v

# Should show:
# origin  https://github.com/YOUR_USERNAME/idea-kanban.git (fetch)
# origin  https://github.com/YOUR_USERNAME/idea-kanban.git (push)
```

---

## Vercel Setup

### Option A: Using Vercel Dashboard (Recommended)

#### 1. Connect to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Continue with GitHub"
3. Authorize Vercel to access your GitHub account
4. Select the `idea-kanban` repository
5. Click "Import"

#### 2. Configure Project

**Framework:** React (auto-detected)
**Build Command:** `npm run build` (auto-detected)
**Output Directory:** `dist` (auto-detected from vite.config.js)

Click "Continue"

#### 3. Configure Environment Variables

In the Environment Variables section, add:

**Name:** `VITE_SUPABASE_URL`
**Value:** Your Supabase project URL (from Settings → API)
**Add to:** Production, Preview, Development

**Name:** `VITE_SUPABASE_ANON_KEY`
**Value:** Your Supabase anon key (from Settings → API)
**Add to:** Production, Preview, Development

Click "Deploy"

### Option B: Using Vercel CLI

```bash
# Login to Vercel
vercel login

# Link project to Vercel
vercel link

# Deploy to production
vercel --prod
```

---

## Environment Variables

### Getting Supabase Credentials

1. Go to [app.supabase.com](https://app.supabase.com)
2. Select your project
3. Click "Settings" → "API"
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

### Environment Variable Format

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Verification

After deployment, verify environment variables are set:

1. Go to Vercel dashboard → Your project
2. Settings → Environment Variables
3. Confirm both variables exist for Production

**Important:** Never commit `.env.local` or `.env` files to GitHub.

---

## Deployment

### Automatic Deployment (via GitHub)

Once Vercel is connected to your GitHub repository:

1. **Make changes** to your code locally
2. **Commit and push** to GitHub:
   ```bash
   git add .
   git commit -m "Feature: Add export functionality"
   git push origin main
   ```
3. **Vercel automatically deploys** within 1-2 minutes

View deployment status:
- Vercel Dashboard: [vercel.com/dashboard](https://vercel.com/dashboard)
- GitHub Actions: Repository → Actions tab

### Manual Deployment (via CLI)

If using Vercel CLI:

```bash
# Deploy to production
vercel --prod

# Deploy to staging (preview)
vercel
```

---

## Post-Deployment Verification

### 1. Check Deployment Status

In Vercel dashboard:
- Status should be "Ready"
- Timestamp shows when deployed
- Build logs should show no errors

### 2. Visit Your App

Click the "Visit" button or go to your domain:
```
https://idea-kanban.vercel.app
```

(Or your custom domain if configured)

### 3. Smoke Test

Test critical features in production:

```javascript
// In browser console on production site
// Check environment variables are set
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL ? '✓ Set' : '✗ Missing')
console.log('Supabase Key:', import.meta.env.VITE_SUPABASE_ANON_KEY ? '✓ Set' : '✗ Missing')
```

✓ **Board loads** with all 7 columns
✓ **Create idea** works (Cmd/Ctrl + N)
✓ **Drag & drop** works
✓ **Edit idea** works
✓ **Export** works (JSON and CSV)
✓ **Keyboard shortcuts** work
✓ **No console errors** (F12 → Console)

### 4. Check Network Performance

In DevTools (F12 → Network):
- Initial load < 2 seconds
- JS bundle < 200kb gzipped
- CSS bundle < 50kb gzipped
- Images optimized

### 5. Test on Mobile

Visit your production URL on mobile:
- Layout responsive
- Touch drag-drop works
- Forms accessible
- No layout shifts

---

## Custom Domain (Optional)

### Add Custom Domain to Vercel

1. Go to your Vercel project → Settings → Domains
2. Add your domain (e.g., `ideas.yourdomain.com`)
3. Add DNS records shown by Vercel to your domain registrar
4. Wait for DNS propagation (5-30 minutes)

### Configure Domain

Once DNS is configured:
1. Vercel automatically generates SSL certificate
2. Your app is live at your custom domain
3. All traffic is HTTPS

---

## Monitoring & Maintenance

### Enable Analytics

In Vercel dashboard:
1. Settings → Analytics
2. Enable Web Vitals
3. Monitor performance metrics

### Set Up Error Monitoring (Optional)

```bash
npm install @sentry/react
# Configure Sentry integration in Vercel
```

### Auto-Scaling

Vercel automatically handles:
- Traffic spikes
- Concurrent users
- Database connections

No manual configuration needed for MVP.

---

## Troubleshooting

### Build Fails with "VITE_SUPABASE_URL not found"

**Problem:** Environment variables not set in Vercel

**Solution:**
1. Go to Vercel project → Settings → Environment Variables
2. Confirm both variables exist
3. Redeploy: Click "Deployments" → Latest → "Redeploy"

### App Shows Blank Page

**Problem:** Build succeeded but nothing displays

**Solution:**
1. Check Vercel build logs for JavaScript errors
2. Check browser console (F12) for runtime errors
3. Verify `dist/index.html` exists and is valid
4. Check that `vite.config.js` has correct `base` path

### Database Connection Fails

**Problem:** "Cannot connect to Supabase" error

**Solution:**
1. Verify Supabase URL is correct (no trailing slash)
2. Verify Supabase anon key is correct
3. Check Supabase project is active and accessible
4. Check network tab - see actual error response

### Performance Slow

**Problem:** App loads slowly in production

**Solution:**
1. Check Vercel analytics for bottleneck
2. Run `npm run build` and check bundle size
3. Consider code splitting for large components
4. Check database query performance in Supabase

---

## Rollback

If deployment breaks your app:

### Rollback via Vercel Dashboard

1. Go to Vercel project → Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

### Rollback via Git

```bash
git revert HEAD
git push origin main
# Vercel automatically redeploys
```

---

## Security Best Practices

✓ **Environment Variables:** Use Vercel's environment variables, never commit secrets
✓ **HTTPS:** All traffic automatically encrypted
✓ **CORS:** Supabase configured for browser access
✓ **RLS Disabled:** Database rules handled at application level (MVP design)
✓ **Rate Limiting:** Configured in Vercel (included in free tier)

---

## Performance Optimization

### Build Size

```bash
npm run build
# Check dist/ size - should be < 400kb total

# Analyze bundle:
npm install -D rollup-plugin-visualizer
# Add to vite.config.js
```

### Caching

Vercel automatically:
- Caches static assets (30 days)
- Compresses with gzip
- Serves from global CDN

### Lazy Loading

Already implemented:
- React.lazy() for route-based code splitting
- Dynamic imports for heavy components

---

## Deployment Checklist

Before deploying to production, verify:

- [ ] Local build successful: `npm run build`
- [ ] Preview looks correct: `npm run preview`
- [ ] No console errors (F12 → Console)
- [ ] All keyboard shortcuts work
- [ ] Drag-drop works
- [ ] Create/edit/delete ideas works
- [ ] Export works (JSON and CSV)
- [ ] Mobile responsive
- [ ] GitHub repository has latest code
- [ ] Vercel connected to GitHub repo
- [ ] Environment variables set in Vercel
- [ ] Build command is `npm run build`
- [ ] Output directory is `dist`
- [ ] Supabase project is active
- [ ] Supabase URL and key are correct

✅ **Ready for deployment!**

---

## Continuous Improvement

### Monitor After Launch

1. Check Vercel Analytics weekly
2. Review error logs for issues
3. Monitor Supabase database for growth
4. Get user feedback and iterate

### Future Enhancements

- Add authentication for multi-user
- Implement real-time collaboration (WebSockets)
- Add CI/CD tests before deployment
- Set up automatic backups
- Implement analytics dashboard

---

*Last updated: 2025-01-30*
