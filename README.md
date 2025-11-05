# PromptForge — Visual Prompt Engineering & Testing Platform

Create, version, and test LLM prompts visually — like Postman, but for prompts.

## 🏗️ Architecture

### Frontend
- **Next.js (App Router)** — Visual drag-and-drop prompt builder UI
- **React Flow / DnD Kit** — For visual prompt pipeline creation
- **Tailwind CSS + Shadcn UI** — Clean, modular component system
- **NextAuth.js** — Secure authentication

### Backend (Node.js Layer)
- **Express** — API gateway for prompt CRUD, versioning, and test orchestration
- **Prisma ORM** — Schema modeling, migrations, and data access layer
- **PostgreSQL** — Primary data store for prompts, test runs, and versions
- **Cloudflare R2** — For storing test result snapshots and large prompt artifacts
- **NextAuth.js** — For authentication and session management

### Backend (Python Layer)
- **FastAPI** — Executes and evaluates prompts via different LLMs
- **Celery + Redis** — For async background job processing and test execution queues
- **Scoring Engine** — Computes LLM output similarity, latency, and cost metrics

### Database / Storage
- **PostgreSQL** — Primary database (Neon / RDS / Railway)
- **Redis** — Cache and queue management
- **Cloudflare R2** — File storage for prompt assets and evaluation logs

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL
- Redis
- Cloudflare R2 account (optional for development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PromptForge
   ```

2. **Set up Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```

3. **Set up Node.js Backend**
   ```bash
   cd backend-node
   npm install
   cp .env.example .env
   npx prisma migrate dev
   npm run dev
   ```

4. **Set up Python Backend**
   ```bash
   cd backend-python
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   uvicorn main:app --reload
   ```

5. **Start Redis and Celery Worker**
   ```bash
   redis-server
   celery -A app.celery_app worker --loglevel=info
   ```

## 📁 Project Structure

```
PromptForge/
├── frontend/          # Next.js frontend application
├── backend-node/      # Express API server
├── backend-python/    # FastAPI LLM execution engine
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

## 🔧 Development

### Commit Conventions

This project uses conventional commit format:

- `feat:` A new feature
- `fix:` A bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Adding or fixing tests
- `chore:` Other changes

## 📝 License

MIT

