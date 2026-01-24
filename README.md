# Pocket CFO 💼

> Your AI-powered personal Chief Financial Officer that transforms email bills into actionable financial insights.

## 🎯 Overview

Pocket CFO is a multi-agent AI system that:
- **Collects** bills from forwarded emails
- **Extracts** structured data (merchant, amount, date, category)
- **Analyzes** spending trends and identifies waste
- **Advises** with personalized, actionable recommendations

## 🏗️ Architecture

```
pocket-cfo/
├── frontend/          # Next.js 14 (App Router)
├── backend/           # FastAPI + Python Agents
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

### Agent Pipeline

```
User Input → Auditor (Extract) → Analyst (Analyze) → Advisor (Advise) → Response
                ↓                      ↓                    ↓
            [Opik Trace]          [Opik Trace]         [Opik Trace]
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- Gemini API Key
- Opik Account (free at comet.com/opik)

### Setup

1. **Clone and install dependencies:**
```bash
# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && pip install -r requirements.txt
```

2. **Configure environment:**
```bash
# Backend
cp backend/.env.example backend/.env
# Add your OPENAI_API_KEY and OPIK_API_KEY

# Frontend
cp frontend/.env.example frontend/.env.local
```

3. **Run development servers:**
```bash
# Terminal 1: Backend
cd backend && uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend && npm run dev
```

4. **Open the app:**
Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Opik Integration

All agent calls are traced with Opik for full observability:
- View traces at your Opik dashboard
- Run experiments with `python -m backend.experiments.auditor_eval`
- Monitor production performance with online evaluations

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python 3.11 |
| LLM | OpenAI GPT-4o-mini |
| Observability | Opik |
| Database | SQLite (dev) |

## 📝 License

MIT
