#!/bin/bash

# Production Deployment Script for Pocket CFO
# This script helps verify and deploy to Vercel

set -e  # Exit on error

echo "🚀 Pocket CFO Production Deployment"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}⚠️  Vercel CLI not found. Installing...${NC}"
    npm install -g vercel
fi

# Step 1: Check Git status
echo "📋 Step 1: Checking Git status..."
if [ -n "$(git status --porcelain)" ]; then
    echo -e "${YELLOW}⚠️  You have uncommitted changes.${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✅ Git working directory is clean${NC}"
fi

# Step 2: Run linting
echo ""
echo "📋 Step 2: Running linter..."
if npm run lint; then
    echo -e "${GREEN}✅ Linter passed${NC}"
else
    echo -e "${RED}❌ Linter failed. Please fix errors before deploying.${NC}"
    exit 1
fi

# Step 3: Type check
echo ""
echo "📋 Step 3: Running TypeScript type check..."
if npx tsc --noEmit; then
    echo -e "${GREEN}✅ TypeScript check passed${NC}"
else
    echo -e "${RED}❌ TypeScript check failed. Please fix errors before deploying.${NC}"
    exit 1
fi

# Step 4: Build check
echo ""
echo "📋 Step 4: Running production build..."
if npm run build; then
    echo -e "${GREEN}✅ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed. Please fix errors before deploying.${NC}"
    exit 1
fi

# Step 5: Check environment variables
echo ""
echo "📋 Step 5: Checking environment variables..."
if [ -z "$GEMINI_API_KEY" ]; then
    echo -e "${YELLOW}⚠️  GEMINI_API_KEY not set in environment${NC}"
    echo "   Make sure to set it in Vercel dashboard before deploying"
else
    echo -e "${GREEN}✅ GEMINI_API_KEY is set${NC}"
fi

# Step 6: Deploy
echo ""
echo "📋 Step 6: Deploying to Vercel..."
echo ""
read -p "Deploy to production? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    vercel --prod
    echo ""
    echo -e "${GREEN}✅ Deployment complete!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Verify deployment in Vercel dashboard"
    echo "2. Test health endpoint: curl https://your-project.vercel.app/api/v1/health"
    echo "3. Test frontend: Visit https://your-project.vercel.app"
else
    echo "Deployment cancelled."
    exit 0
fi
