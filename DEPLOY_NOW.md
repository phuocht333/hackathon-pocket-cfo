# 🚀 Deploy Now - Step by Step

## Current Issue
Your Git email (`phuocht333@gmail.com`) doesn't have access to Vercel team `phuochuynh159`.

## ✅ Easiest Solution: Use Vercel Dashboard

### Step 1: Prepare Your Code
```bash
# Make sure code is pushed to GitHub
git add .
git commit -m "Ready for production deployment"
git push origin main
```

### Step 2: Deploy via Dashboard

1. **Go to Vercel**
   - Visit: https://vercel.com
   - Sign in with your account

2. **Create New Project**
   - Click **"Add New Project"** button
   - Click **"Import Git Repository"**
   - Select your repository (hackathon/pocket-cfo)

3. **Configure Project**
   - **Project Name**: `pocket-cfo` (or any name you like)
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (root)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)

4. **Set Environment Variables** (Required)
   Click **"Environment Variables"** and add:

   **Required:**
   ```
   GEMINI_API_KEY = AIzaSyDv-N2NcicRXs5j1PuEfqrYoFkiYg2bSNQ
   OPIK_API_KEY = SfAgraVF6QlYIVBaMeRFWvn2k
   OPIK_WORKSPACE = phuoc-huynh
   ```

   **Recommended:**
   ```
   GEMINI_MODEL = gemini-2.0-flash
   OPIK_PROJECT_NAME = pocket-cfo
   APP_ENV = production
   NODE_ENV = production
   ```

   ⚠️ **Note**: Opik is MANDATORY. The app will fail to start without `OPIK_API_KEY` and `OPIK_WORKSPACE`.

5. **Deploy**
   - Click **"Deploy"** button
   - Wait 2-3 minutes for build
   - ✅ Your app is live!

### Step 3: Verify Deployment

After deployment completes:

1. **Check Health**
   ```bash
   curl https://your-project.vercel.app/api/v1/health
   ```

2. **Visit Frontend**
   - Open: `https://your-project.vercel.app`
   - Should see Pocket CFO interface

3. **Test API**
   ```bash
   curl -X POST https://your-project.vercel.app/api/v1/bills \
     -H "Content-Type: application/json" \
     -d '{"raw_content": "Test bill: $50 at Amazon on 2024-01-15"}'
   ```

## Alternative: Fix CLI and Deploy

If you prefer using CLI:

```bash
# Remove team configuration
rm -rf .vercel

# Login fresh
vercel login

# Link project (select PERSONAL account when prompted)
vercel link

# Deploy
vercel --prod
```

**Important**: When `vercel link` asks for scope, select your **personal account**, NOT the team.

---

## 🎯 Recommended: Dashboard Method

**Why Dashboard is Better:**
- ✅ No CLI configuration needed
- ✅ No team permission issues
- ✅ Visual interface for environment variables
- ✅ Easy to manage deployments
- ✅ Better error messages

**Go with Dashboard method - it's faster and more reliable!**
