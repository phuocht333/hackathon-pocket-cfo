#!/bin/bash

# Quick fix for Vercel team access error
# This script removes team link and sets up for personal account deployment

echo "🔧 Fixing Vercel deployment configuration..."
echo ""

# Remove team link
if [ -d ".vercel" ]; then
    echo "Removing existing team link..."
    rm -rf .vercel
    echo "✅ Removed .vercel directory"
fi

echo ""
echo "Next steps:"
echo "1. Run: vercel login"
echo "2. Run: vercel link"
echo "   → When asked for scope, select your PERSONAL account (not team)"
echo "3. Run: vercel --prod"
echo ""
echo "OR use Vercel Dashboard (easier):"
echo "1. Go to vercel.com"
echo "2. Add New Project → Import your repo"
echo "3. Select PERSONAL account (not team)"
echo "4. Set environment variables and deploy"
echo ""
