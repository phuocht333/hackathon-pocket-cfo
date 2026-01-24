# Production Deployment Checklist

Use this checklist before deploying to production.

## Pre-Deployment

### Code Quality
- [ ] All TypeScript errors fixed (`npx tsc --noEmit`)
- [ ] Linter passes (`npm run lint`)
- [ ] Build succeeds locally (`npm run build`)
- [ ] All tests pass (if applicable)
- [ ] Code reviewed and approved

### Environment Variables
- [ ] `GEMINI_API_KEY` - Set in Vercel dashboard
- [ ] `GEMINI_MODEL` - Set (default: `gemini-2.0-flash`)
- [ ] `APP_ENV` - Set to `production`
- [ ] `NODE_ENV` - Set to `production`
- [ ] `FRONTEND_URL` - Set to production URL (optional)
- [ ] `OPIK_API_KEY` - Set if using observability (optional)
- [ ] `OPIK_WORKSPACE` - Set if using Opik (optional)

### Git & Repository
- [ ] All changes committed
- [ ] Code pushed to repository
- [ ] Main branch is up to date
- [ ] No sensitive data in code (API keys, secrets)

### Configuration
- [ ] `vercel.json` configured correctly
- [ ] `.vercelignore` excludes unnecessary files
- [ ] `.env.example` documents all variables
- [ ] `package.json` has correct scripts

## Deployment

### Vercel Setup
- [ ] Vercel account created
- [ ] Repository connected to Vercel
- [ ] Environment variables configured
- [ ] Build settings verified (auto-detected)
- [ ] Region selected (default: `iad1`)

### Deployment Process
- [ ] Initial deployment triggered
- [ ] Build completes successfully
- [ ] No build errors or warnings
- [ ] Deployment URL accessible

## Post-Deployment Verification

### Health Checks
- [ ] `/api/v1/health` returns 200 OK
- [ ] `/api/v1/health/ready` shows all checks passed
- [ ] `/api/v1/health/live` returns alive status

### API Endpoints
- [ ] `POST /api/v1/bills` - Creates bill successfully
- [ ] `GET /api/v1/bills` - Returns bills list
- [ ] `GET /api/v1/bills/[id]` - Returns specific bill
- [ ] `DELETE /api/v1/bills/[id]` - Deletes bill
- [ ] `GET /api/v1/analysis` - Returns analysis
- [ ] `POST /api/v1/chat` - Returns chat response

### Frontend
- [ ] Homepage loads correctly
- [ ] UI components render properly
- [ ] No console errors
- [ ] Responsive design works
- [ ] Forms submit correctly

### Performance
- [ ] Page load time < 3 seconds
- [ ] API responses < 2 seconds
- [ ] No memory leaks
- [ ] Serverless functions scale properly

### Security
- [ ] HTTPS enabled (automatic on Vercel)
- [ ] API keys not exposed in client code
- [ ] CORS configured correctly
- [ ] No sensitive data in logs

## Monitoring Setup

### Observability (Optional)
- [ ] Opik configured (if using)
- [ ] Traces appearing in Opik dashboard
- [ ] Error tracking enabled

### Logging
- [ ] Vercel logs accessible
- [ ] Error logs monitored
- [ ] Performance metrics tracked

## Documentation

- [ ] README.md updated
- [ ] DEPLOY.md created
- [ ] API documentation current
- [ ] Environment variables documented

## Rollback Plan

- [ ] Know how to rollback in Vercel dashboard
- [ ] Previous working deployment identified
- [ ] Rollback procedure tested

---

## Quick Deploy Command

```bash
# Verify everything first
npm run lint
npx tsc --noEmit
npm run build

# Then deploy
vercel --prod
```

## Emergency Contacts

- Vercel Support: https://vercel.com/support
- Documentation: https://vercel.com/docs
- Status Page: https://www.vercel-status.com

---

**Status**: ⬜ Not Started | 🟡 In Progress | ✅ Complete
