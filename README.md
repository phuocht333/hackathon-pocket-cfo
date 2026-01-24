# Pocket CFO 💼

> Your AI-powered personal Chief Financial Officer that transforms bills into actionable financial insights.

## 🎯 Overview

Pocket CFO is a full-stack Next.js application that:
- **Extracts** structured data from raw bill content (merchant, amount, date, category)
- **Analyzes** spending trends and identifies waste
- **Advises** with personalized, actionable recommendations

## 🏗️ Architecture

```
pocket-cfo/
├── src/
│   ├── app/              # Next.js App Router (pages + API routes)
│   │   ├── api/v1/      # API endpoints
│   │   └── ...          # Frontend pages
│   ├── components/       # React components
│   └── lib/             # Shared libraries
│       ├── agents/      # AI agents (Auditor, Analyst, Advisor)
│       ├── core/        # Configuration & dependencies
│       ├── schemas/     # TypeScript/Zod schemas
│       ├── services/    # Business logic services
│       └── stores/      # Data stores
├── package.json
└── next.config.ts
```

### Agent Pipeline

```
User Input → Auditor (Extract) → Analyst (Analyze) → Advisor (Advise) → Response
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Gemini API Key ([Get one here](https://aistudio.google.com/apikey))

### Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY
```

3. **Run development server:**
```bash
npm run dev
```

4. **Open the app:**
Navigate to [http://localhost:3000](http://localhost:3000)

## 📡 API Endpoints

All API routes are under `/api/v1/`:

- `GET /api/v1/health` - Health check
- `GET /api/v1/health/ready` - Readiness check
- `GET /api/v1/health/live` - Liveness check
- `POST /api/v1/bills` - Create a bill from raw content
- `GET /api/v1/bills` - List all bills
- `GET /api/v1/bills/[billId]` - Get a specific bill
- `DELETE /api/v1/bills/[billId]` - Delete a bill
- `GET /api/v1/analysis` - Get spending analysis
- `POST /api/v1/chat` - Send a chat message

## 🚀 Deployment to Production

### Quick Deploy (5 minutes)

**Option 1: Via Vercel Dashboard (Recommended)**
1. Push code to GitHub: `git push origin main`
2. Go to [vercel.com](https://vercel.com) → Add New Project
3. Import your repository
4. Set environment variables (see below)
5. Click "Deploy" → Done! 🎉

**Option 2: Via Vercel CLI**
```bash
npm i -g vercel
vercel login
vercel --prod
```

**Option 3: Automated Script**
```bash
./scripts/deploy.sh
```

### Required Environment Variables

Set these in **Vercel Dashboard → Settings → Environment Variables**:

**Required:**
- `GEMINI_API_KEY` - Your Gemini API key ([Get one here](https://aistudio.google.com/apikey))
- `OPIK_API_KEY` - Opik API key (MANDATORY) - Get from [comet.com/opik](https://www.comet.com/opik)
- `OPIK_WORKSPACE` - Opik workspace name (MANDATORY)

**Recommended:**
- `GEMINI_MODEL` - Model name (default: `gemini-2.0-flash`)
- `APP_ENV` - Set to `production`
- `NODE_ENV` - Set to `production`
- `OPIK_PROJECT_NAME` - Opik project name (default: `pocket-cfo`)

⚠️ **Important**: Opik is MANDATORY. The application will fail to start without both `OPIK_API_KEY` and `OPIK_WORKSPACE` environment variables.

📖 **Full deployment guide**: See [DEPLOY.md](./DEPLOY.md) for complete instructions, troubleshooting, and best practices.

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| LLM | Google Gemini 2.0 Flash |
| Validation | Zod |
| Deployment | Vercel |

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/v1/           # API routes (serverless functions)
│   │   ├── bills/        # Bill endpoints
│   │   ├── analysis/     # Analysis endpoints
│   │   ├── chat/         # Chat endpoints
│   │   └── health/       # Health check endpoints
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/            # React components
│   ├── BillUpload.tsx    # Bill upload component
│   ├── Chat.tsx          # Chat interface
│   └── Dashboard.tsx     # Dashboard component
└── lib/                  # Shared libraries
    ├── agents/           # AI agents
    │   ├── base.ts       # Base agent class
    │   ├── auditor.ts    # Bill extraction agent
    │   ├── analyst.ts    # Spending analysis agent
    │   └── advisor.ts    # Financial advisor agent
    ├── core/             # Core configuration
    │   ├── config.ts     # Environment configuration
    │   └── dependencies.ts # Dependency injection
    ├── schemas/          # TypeScript schemas
    │   ├── bill.ts       # Bill schemas
    │   ├── chat.ts       # Chat schemas
    │   └── insight.ts    # Insight schemas
    ├── services/         # Business logic
    │   ├── bill-service.ts
    │   └── chat-service.ts
    ├── stores/            # Data stores
    │   └── bill-store.ts # In-memory bill storage
    ├── api.ts            # API client
    └── utils.ts          # Utility functions
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env.local` file:

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.0-flash
APP_ENV=development
```

## 📊 Observability with Opik

Pocket CFO includes built-in observability using [Opik](https://www.comet.com/opik) for tracing agent executions:

- **Automatic Tracing**: All agent functions (Auditor, Analyst, Advisor) are automatically traced
- **Service-Level Tracking**: Bill processing and chat interactions are tracked
- **Error Tracking**: Failures are captured with full context
- **Performance Monitoring**: Track execution times and token usage

### ⚠️ Opik is MANDATORY

**Opik integration is REQUIRED** - the application will fail to start if Opik is not configured.

### Setting Up Opik

1. **Get an Opik API Key**: Sign up at [comet.com/opik](https://www.comet.com/opik)
2. **Configure Environment Variables** (Required):
   ```env
   OPIK_API_KEY=your_api_key_here
   OPIK_WORKSPACE=your_workspace_name
   OPIK_PROJECT_NAME=pocket-cfo
   ```
3. **View Traces**: Traces will appear in your Opik dashboard automatically

**The application requires both `OPIK_API_KEY` and `OPIK_WORKSPACE` to be set.**

## 📝 Notes

- **Storage**: The app uses in-memory storage (`billStore`) which resets between serverless function invocations. For production, consider using a database (PostgreSQL, MongoDB, etc.).
- **API Routes**: All API routes run as serverless functions on Vercel.
- **Type Safety**: Full TypeScript with Zod validation for runtime type checking.
- **Observability**: Opik tracing is integrated for all agent functions (optional).

## 📄 License

MIT
