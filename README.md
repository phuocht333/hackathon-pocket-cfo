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

## 🚀 Deployment to Vercel

### Quick Deploy

1. **Push to GitHub/GitLab/Bitbucket**

2. **Import to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your repository

3. **Set Environment Variables:**
   - `GEMINI_API_KEY` - Your Gemini API key (required)
   - `GEMINI_MODEL` - Model name (default: `gemini-2.0-flash`)

4. **Deploy:**
   - Click "Deploy"
   - Your app will be live at `https://your-project.vercel.app`

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed deployment instructions.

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

## 📝 Notes

- **Storage**: The app uses in-memory storage (`billStore`) which resets between serverless function invocations. For production, consider using a database (PostgreSQL, MongoDB, etc.).
- **API Routes**: All API routes run as serverless functions on Vercel.
- **Type Safety**: Full TypeScript with Zod validation for runtime type checking.

## 📄 License

MIT
