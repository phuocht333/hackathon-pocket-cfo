# Troubleshooting Deployment Issues

## Common Vercel Deployment Errors

### Error: Git author must have access to the team

**Error Message:**
```
Error: Git author phuocht333@gmail.com must have access to the team phuochuynh159's projects on Vercel to create deployments.
```

**Solutions:**

#### Option 1: Deploy to Personal Account (Easiest)
```bash
# Logout and login with personal account
vercel logout
vercel login

# Deploy to your personal account (not team)
vercel --prod
```

#### Option 2: Link Git Email to Vercel Account
1. Go to [vercel.com/account](https://vercel.com/account)
2. Check your account email matches: `phuocht333@gmail.com`
3. If not, update your Vercel account email
4. Or add `phuocht333@gmail.com` as an additional email

#### Option 3: Add Yourself to Team
1. Go to [vercel.com/teams/phuochuynh159](https://vercel.com/teams/phuochuynh159)
2. Click "Members" → "Invite Member"
3. Invite `phuocht333@gmail.com`
4. Accept the invitation
5. Try deploying again

#### Option 4: Use Vercel Dashboard Instead
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your repository directly
4. This bypasses CLI team restrictions

#### Option 5: Change Git Author Email
```bash
# Set Git email to match Vercel account
git config user.email "your-vercel-email@example.com"

# Or for this repo only
git config user.email "your-vercel-email@example.com" --local

# Then commit and push
git commit --amend --reset-author
git push --force-with-lease
```

### Error: Build Fails

**Check:**
1. Environment variables are set in Vercel dashboard
2. `GEMINI_API_KEY` is valid
3. Build logs in Vercel dashboard for specific errors

**Fix:**
```bash
# Test build locally first
npm run build

# If it fails locally, fix errors before deploying
```

### Error: API Routes Return 500

**Check:**
1. Environment variables are accessible in serverless functions
2. API keys are valid
3. Check function logs in Vercel dashboard

**Fix:**
- Verify environment variables in Vercel → Settings → Environment Variables
- Ensure variables are set for "Production" environment
- Check logs: `vercel logs [deployment-url]`

### Error: CORS Issues

**Fix:**
1. Set `FRONTEND_URL` environment variable in Vercel
2. Set it to your production URL: `https://your-project.vercel.app`
3. Or set to `*` for development (not recommended for production)

### Error: Module Not Found

**Fix:**
```bash
# Ensure all dependencies are in package.json
npm install

# Check node_modules is not committed
# Should be in .gitignore
```

## Quick Fixes

### Reset Vercel CLI
```bash
vercel logout
rm -rf .vercel
vercel login
vercel link  # Re-link project
```

### Deploy Without Team
```bash
# Deploy to personal account
vercel --prod --yes

# Or specify no team
vercel --prod --scope=your-username
```

### Check Current Configuration
```bash
# See current Vercel config
cat .vercel/project.json

# See who you're logged in as
vercel whoami

# List teams
vercel teams ls
```

## Still Having Issues?

1. **Use Vercel Dashboard**: Most reliable method
   - Go to vercel.com
   - Import repository
   - Set environment variables
   - Deploy

2. **Check Vercel Status**: https://www.vercel-status.com

3. **Contact Support**: https://vercel.com/support
