# PromptForge — Visual Prompt Engineering & Testing Platform

Create, version, and test LLM prompts visually — like Postman, but for prompts.

## 🚀 Quick Start (Docker - Recommended)

Start everything with a single command:

```bash
make docker-up
```

Or manually:
```bash
docker-compose up -d
```

This will start:
- Frontend (http://localhost:3000)
- Node.js Backend API (http://localhost:4000)
- Python Backend API (http://localhost:8000)
- Celery Worker (background tasks)
- PostgreSQL (database)
- Redis (job queue)

### Other Docker Commands

```bash
make docker-down      # Stop all services
make docker-logs      # View logs
make docker-build     # Rebuild images
make docker-restart   # Restart services
```

### Setup Database

After starting services for the first time:

```bash
make setup-db
```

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
- **PostgreSQL** — Primary database
- **Redis** — Cache and queue management
- **Cloudflare R2** — File storage for prompt assets and evaluation logs

## 📝 Environment Variables

Create a `.env` file in the root directory (or set environment variables):

```env
# Required
NEXTAUTH_SECRET=your-secret-key-here
OPENAI_API_KEY=sk-...  # Or at least one LLM provider key

# Optional
ANTHROPIC_API_KEY=
MISTRAL_API_KEY=
GOOGLE_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

The docker-compose.yml will automatically use these environment variables.

## 🔧 Development

### Using Docker (Recommended)

```bash
# Start all services
make docker-up

# View logs
make docker-logs

# Restart a specific service
docker-compose restart frontend

# Stop all services
make docker-down
```

### Local Development (Without Docker)

If you prefer to run services locally:

```bash
# Install dependencies
make install

# Start services manually (4 terminals):
# Terminal 1: make dev-frontend
# Terminal 2: make dev-backend
# Terminal 3: cd backend-python && source venv/bin/activate && uvicorn main:app --reload
# Terminal 4: cd backend-python && source venv/bin/activate && celery -A app.celery_app worker --loglevel=info
```

## 📁 Project Structure

```
PromptForge/
├── frontend/          # Next.js frontend application
├── backend-node/      # Express API server
├── backend-python/    # FastAPI LLM execution engine
├── shared/            # Shared types and utilities
├── docker-compose.yml # Docker Compose configuration
└── Makefile          # Development commands
```

## 🛠️ Available Commands

See all available commands:
```bash
make help
```

## 📚 Documentation

- [Frontend README](frontend/README.md)
- [Node.js Backend README](backend-node/README.md)
- [Python Backend README](backend-python/README.md)
- [Contributing Guidelines](CONTRIBUTING.md)

## 🔧 Troubleshooting

### Services won't start
```bash
# Check logs
make docker-logs

# Rebuild images
make docker-build

# Restart services
make docker-restart
```

### Database issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d postgres redis
make setup-db
```

### Port conflicts
If ports 3000, 4000, 8000, 5432, or 6379 are in use, either:
1. Stop the conflicting services
2. Update port mappings in `docker-compose.yml`

## 📝 License

MIT
