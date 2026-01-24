# Vercel Deployment Guide

This guide explains how to deploy the Pocket CFO application to Vercel.

## Prerequisites

1. A Vercel account (sign up at [vercel.com](https://vercel.com))
2. A GitHub/GitLab/Bitbucket repository with your code
3. A Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

## Deployment Steps

### 1. Connect Repository to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your repository
4. Vercel will automatically detect Next.js (no configuration needed)

### 2. Configure Environment Variables

In the Vercel project settings, add the following environment variables:

**Required:**
- `GEMINI_API_KEY` - Your Gemini API key
- `OPIK_API_KEY` - Opik API key for observability (MANDATORY)
- `OPIK_WORKSPACE` - Opik workspace name (MANDATORY)

**Recommended:**
- `GEMINI_MODEL` - Model name (default: `gemini-2.0-flash`)
- `APP_ENV` - Environment (default: `production`)
- `NODE_ENV` - Node environment (default: `production`)
- `FRONTEND_URL` - Frontend URL for CORS (comma-separated for multiple)
- `OPIK_PROJECT_NAME` - Opik project name (default: `pocket-cfo`)

⚠️ **Important**: Opik is MANDATORY. The application will fail to start if `OPIK_API_KEY` or `OPIK_WORKSPACE` are not set.

### 3. Build Configuration

Vercel will automatically detect Next.js and use the correct build settings. The build command is:
```bash
npm run build
```

### 4. Deploy

1. Click "Deploy" in Vercel
2. Wait for the build to complete
3. Your application will be live at `https://your-project.vercel.app`

## Project Structure

The project uses Next.js App Router with API routes:

```
pocket-cfo/
├── src/
│   ├── app/
│   │   ├── api/v1/          # API routes
│   │   │   ├── bills/       # Bill endpoints
│   │   │   ├── analysis/    # Analysis endpoints
│   │   │   ├── chat/        # Chat endpoints
│   │   │   └── health/      # Health check endpoints
│   │   └── ...              # Frontend pages
│   └── lib/
│       ├── agents/          # AI agents
│       ├── core/            # Core configuration
│       ├── schemas/         # TypeScript schemas
│       ├── services/        # Business logic services
│       └── stores/          # Data stores
├── package.json
├── next.config.ts
└── vercel.json
```

## API Routes

All API routes are under `/api/v1/`:

- `GET /api/v1/health` - Health check
- `GET /api/v1/health/ready` - Readiness check
- `GET /api/v1/health/live` - Liveness check
- `POST /api/v1/bills` - Create a bill
- `GET /api/v1/bills` - List all bills
- `GET /api/v1/bills/[billId]` - Get a specific bill
- `DELETE /api/v1/bills/[billId]` - Delete a bill
- `GET /api/v1/analysis` - Get spending analysis
- `POST /api/v1/chat` - Send a chat message

## Environment Variables

Create a `.env.local` file for local development (this file should not be committed):

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.0-flash
APP_ENV=development
```

## Troubleshooting

### Build Fails

1. Check that all environment variables are set in Vercel
2. Verify `GEMINI_API_KEY` is correct
3. Check build logs in Vercel dashboard

### API Routes Not Working

1. Ensure routes are in `src/app/api/v1/` directory
2. Check that route files export the correct HTTP methods (GET, POST, etc.)
3. Verify environment variables are accessible in serverless functions

### CORS Issues

1. Set `FRONTEND_URL` environment variable in Vercel
2. Ensure the frontend URL matches your deployment URL

## Notes

- The application uses in-memory storage (billStore) which resets between serverless function invocations
- For production, consider using a database (PostgreSQL, MongoDB, etc.)
- API routes run as serverless functions on Vercel
- Each API route creates new service instances (they share the Gemini client singleton)
