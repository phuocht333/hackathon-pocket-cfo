# 🚀 Quick Deploy to Production

## Fastest Way (3 Steps)

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for production"
git push origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Add environment variable: `GEMINI_API_KEY=your_key_here`
5. Click **"Deploy"**

### 3. Verify
```bash
# Check health endpoint
curl https://your-project.vercel.app/api/v1/health
```

**Done!** Your app is live. 🎉

---

## Using Vercel CLI

```bash
# Install CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

---

## Required Environment Variables

**Required:**
- `GEMINI_API_KEY` - Get from [Google AI Studio](https://aistudio.google.com/apikey)
- `OPIK_API_KEY` - Get from [comet.com/opik](https://www.comet.com/opik) (MANDATORY)
- `OPIK_WORKSPACE` - Your Opik workspace name (MANDATORY)

**Recommended:**
- `GEMINI_MODEL=gemini-2.0-flash`
- `APP_ENV=production`
- `NODE_ENV=production`
- `OPIK_PROJECT_NAME=pocket-cfo`

⚠️ **Note**: Opik is MANDATORY. The application will fail to start without `OPIK_API_KEY` and `OPIK_WORKSPACE`.

---

## Troubleshooting

**Build fails?**
- Check `GEMINI_API_KEY` is set
- View logs in Vercel dashboard

**API returns 500?**
- Verify environment variables
- Check function logs

**Need help?**
- See [DEPLOY.md](./DEPLOY.md) for full guide
- Check [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)
