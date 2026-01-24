# Fix: Vercel Team Access Error

## Problem
```
Error: Git author phuocht333@gmail.com must have access to the team phuochuynh159's projects
```

Your Git email doesn't match your Vercel team permissions.

## Solution 1: Deploy to Personal Account (Recommended)

```bash
# Remove current team link
rm -rf .vercel

# Login and link to personal account
vercel login
vercel link

# When prompted:
# - Set up and deploy? Yes
# - Which scope? Select your personal account (not team)
# - Link to existing project? No (create new)

# Deploy
vercel --prod
```

## Solution 2: Use Vercel Dashboard (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Make sure you're logged in
3. Click **"Add New Project"**
4. Import your GitHub repository
5. **Important**: When creating project, select your **personal account** (not team)
6. Set environment variables:
   - `GEMINI_API_KEY=AIzaSyDv-N2NcicRXs5j1PuEfqrYoFkiYg2bSNQ`
   - `GEMINI_MODEL=gemini-2.0-flash`
   - `OPIK_API_KEY=SfAgraVF6QlYIVBaMeRFWvn2k`
   - `OPIK_WORKSPACE=phuoc-huynh`
   - `OPIK_PROJECT_NAME=pocket-cfo`
7. Click **"Deploy"**

## Solution 3: Add Email to Team

1. Go to [vercel.com/teams/phuochuynh159/settings/members](https://vercel.com/teams/phuochuynh159/settings/members)
2. Click **"Invite Member"**
3. Invite `phuocht333@gmail.com`
4. Accept invitation from email
5. Try deploying again: `vercel --prod`

## Solution 4: Change Git Author Email

```bash
# Change Git email for this repo
git config user.email "your-vercel-account-email@example.com" --local

# Verify
git config user.email

# Then deploy
vercel --prod
```

## Quick Fix (Try This First)

```bash
# Remove team link
rm -rf .vercel

# Deploy fresh (will prompt for account selection)
vercel --prod

# When prompted, select your PERSONAL account, not team
```

## Recommended: Use Dashboard Method

The **Vercel Dashboard** method (Solution 2) is the most reliable and doesn't require CLI configuration.
