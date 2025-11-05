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

#### Quick Start (Using Makefile)

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd PromptForge
   ```

2. **Install all dependencies**

   ```bash
   make install
   ```

3. **Start PostgreSQL and Redis (using Docker)**

   ```bash
   make start-services
   ```

4. **Set up the database**

   ```bash
   make setup-db
   ```

5. **Start all services** (in separate terminals):

   ```bash
   # Terminal 1: Frontend
   make dev-frontend

   # Terminal 2: Node.js Backend
   make dev-backend

   # Terminal 3: Python Backend
   make dev-python

   # Terminal 4: Celery Worker
   cd backend-python
   source venv/bin/activate
   celery -A app.celery_app worker --loglevel=info
   ```

#### Manual Setup

1. **Start infrastructure services**

   ```bash
   docker-compose up -d
   ```

2. **Set up Frontend**

   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   # Edit .env.local with your configuration
   npm run dev
   ```

3. **Set up Node.js Backend**

   ```bash
   cd backend-node
   npm install
   cp .env.example .env
   # Edit .env with your DATABASE_URL
   npx prisma generate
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
   # Edit .env with your API keys
   uvicorn main:app --reload
   ```

5. **Start Celery Worker** (in a separate terminal)
   ```bash
   cd backend-python
   source venv/bin/activate
   celery -A app.celery_app worker --loglevel=info
   ```

### Environment Variables

Configure the following environment variables:

**Frontend** (`.env.local`):

- `NEXTAUTH_URL` - Frontend URL (default: http://localhost:3000)
- `NEXTAUTH_SECRET` - Secret for NextAuth.js
- `NEXT_PUBLIC_API_URL` - Node.js backend URL (default: http://localhost:4000)
- OAuth provider credentials (optional)

**Node.js Backend** (`.env`):

- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 4000)
- `NEXTAUTH_SECRET` - Secret for NextAuth.js
- `PYTHON_API_URL` - Python backend URL (default: http://localhost:8000)
- `REDIS_URL` - Redis connection string

**Python Backend** (`.env`):

- `REDIS_URL` - Redis connection string for Celery
- `NODE_BACKEND_URL` - Node.js backend URL
- `OPENAI_API_KEY` - OpenAI API key
- `ANTHROPIC_API_KEY` - Anthropic API key
- `MISTRAL_API_KEY` - Mistral AI API key
- `GOOGLE_API_KEY` - Google Gemini API key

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

### Available Commands

- `make install` - Install all dependencies
- `make setup-db` - Set up database and run migrations
- `make migrate` - Run database migrations
- `make db-studio` - Open Prisma Studio
- `make start-services` - Start PostgreSQL and Redis via Docker
- `make stop-services` - Stop Docker services
- `make dev-frontend` - Start frontend only
- `make dev-backend` - Start Node.js backend only
- `make dev-python` - Start Python backend only

### Commit Conventions

This project uses conventional commit format:

- `feat:` A new feature
- `fix:` A bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Adding or fixing tests
- `chore:` Other changes

See [CONTRIBUTING.md](CONTRIBUTING.md) for more details.

## 📚 Documentation

- [Frontend README](frontend/README.md)
- [Node.js Backend README](backend-node/README.md)
- [Python Backend README](backend-python/README.md)
- [Contributing Guidelines](CONTRIBUTING.md)

## 📝 License

MIT
