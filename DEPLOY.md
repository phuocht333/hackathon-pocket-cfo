# Production Deployment Guide

Complete guide to deploy Pocket CFO to production on Vercel.

## 🚀 Quick Start (5 minutes)

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push your code to GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Ready for production deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in
   - Click **"Add New Project"**
   - Import your repository
   - Vercel will auto-detect Next.js

3. **Configure Environment Variables** (Required)
   - In project settings → Environment Variables, add:
   
   **Required:**
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     OPIK_API_KEY=your_opik_api_key_here
     OPIK_WORKSPACE=your_workspace_name
     ```
   
   **Recommended:**
     ```
     GEMINI_MODEL=gemini-2.0-flash
     APP_ENV=production
     NODE_ENV=production
     OPIK_PROJECT_NAME=pocket-cfo
     ```
   
   ⚠️ **Note**: Opik is MANDATORY. The app will fail to start without `OPIK_API_KEY` and `OPIK_WORKSPACE`.

4. **Deploy**
   - Click **"Deploy"**
   - Wait ~2-3 minutes for build
   - Your app is live! 🎉

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

## 📋 Pre-Deployment Checklist

Before deploying, ensure:

- [ ] All environment variables are set in Vercel dashboard
- [ ] `GEMINI_API_KEY` is valid and has quota
- [ ] Code is pushed to Git repository
- [ ] Build passes locally: `npm run build`
- [ ] TypeScript compiles: `npx tsc --noEmit`
- [ ] Linter passes: `npm run lint`
- [ ] Test API endpoints locally

## 🔐 Required Environment Variables

### Production Environment Variables

Set these in **Vercel Dashboard → Settings → Environment Variables**:

#### Required
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

#### Recommended
```env
GEMINI_MODEL=gemini-2.0-flash
APP_ENV=production
NODE_ENV=production
FRONTEND_URL=https://your-project.vercel.app
```

#### Optional (Observability)
```env
OPIK_API_KEY=your_opik_api_key
OPIK_WORKSPACE=your_workspace
OPIK_PROJECT_NAME=pocket-cfo
```

## 🏗️ Build Configuration

Vercel automatically detects Next.js and uses:
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`
- **Node Version**: 20.x (auto-detected)

## 🌍 Deployment Regions

Current configuration uses `iad1` (US East). To change:

1. Edit `vercel.json`:
   ```json
   {
     "framework": "nextjs",
     "regions": ["iad1", "sfo1"]  // Add more regions
   }
   ```

2. Available regions:
   - `iad1` - Washington, D.C., USA
   - `sfo1` - San Francisco, USA
   - `hnd1` - Tokyo, Japan
   - `syd1` - Sydney, Australia
   - `fra1` - Frankfurt, Germany

## ✅ Post-Deployment Verification

After deployment, verify:

1. **Health Check**
   ```bash
   curl https://your-project.vercel.app/api/v1/health
   ```
   Should return: `{"status":"healthy",...}`

2. **Readiness Check**
   ```bash
   curl https://your-project.vercel.app/api/v1/health/ready
   ```
   Should show all checks as "configured"

3. **Frontend Loads**
   - Visit `https://your-project.vercel.app`
   - Should see the Pocket CFO interface

4. **API Endpoints Work**
   - Test creating a bill via POST `/api/v1/bills`
   - Test chat via POST `/api/v1/chat`

## 🔍 Monitoring & Debugging

### View Logs
- **Vercel Dashboard**: Project → Logs tab
- **CLI**: `vercel logs [deployment-url]`

### Common Issues

#### Build Fails
- Check build logs in Vercel dashboard
- Verify `GEMINI_API_KEY` is set
- Ensure Node.js version is compatible (20+)

#### API Routes Return 500
- Check function logs in Vercel dashboard
- Verify environment variables are set
- Check API key validity

#### CORS Errors
- Set `FRONTEND_URL` environment variable
- Ensure it matches your deployment URL

## 🔄 Continuous Deployment

Vercel automatically deploys on every push to:
- `main` branch → Production
- Other branches → Preview deployments

To disable auto-deploy:
1. Settings → Git
2. Uncheck "Automatically deploy"

## 📊 Performance Optimization

### Already Configured
- ✅ Serverless functions (automatic scaling)
- ✅ Edge caching for static assets
- ✅ Automatic code splitting
- ✅ Image optimization (Next.js built-in)

### Recommended Additions
- Consider adding a database (PostgreSQL/MongoDB) for persistent storage
- Add Redis for caching if needed
- Enable Vercel Analytics for performance monitoring

## 🔒 Security Checklist

- [ ] API keys stored in Vercel environment variables (not in code)
- [ ] `.env.local` is in `.gitignore`
- [ ] No sensitive data in client-side code
- [ ] CORS properly configured
- [ ] Rate limiting considered (if needed)

## 📈 Scaling Considerations

### Current Setup
- Serverless functions scale automatically
- In-memory storage (resets between invocations)
- No database required for MVP

### For Production Scale
1. **Add Database**: Replace `billStore` with PostgreSQL/MongoDB
2. **Add Caching**: Redis for frequently accessed data
3. **Add CDN**: Vercel Edge Network (automatic)
4. **Monitor**: Use Opik or Vercel Analytics

## 🆘 Support & Troubleshooting

### Get Help
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Check build logs in Vercel dashboard

### Rollback Deployment
1. Go to Vercel Dashboard → Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

## 🎯 Next Steps After Deployment

1. **Set up custom domain** (optional)
   - Settings → Domains → Add domain

2. **Enable analytics** (optional)
   - Settings → Analytics → Enable

3. **Set up monitoring** (recommended)
   - Configure Opik for agent observability
   - Set up Vercel monitoring alerts

4. **Test production endpoints**
   - Verify all API routes work
   - Test error handling
   - Check performance

---

**Ready to deploy?** Follow the Quick Start guide above! 🚀
