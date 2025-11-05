# Setup Checklist - What You Need to Provide

This checklist outlines what you need to provide and configure to get PromptForge running.

## ✅ Prerequisites

Make sure you have installed:

- [ ] Node.js 18+
- [ ] Python 3.11+
- [ ] Docker & Docker Compose (for PostgreSQL and Redis)
- [ ] Git

## 🔑 API Keys & Credentials (Required)

### LLM Provider API Keys

You need at least ONE of these to test prompts:

- [ ] **OpenAI API Key** - Get from https://platform.openai.com/api-keys
  - Required for: GPT-4, GPT-3.5 models
- [ ] **Anthropic API Key** - Get from https://console.anthropic.com/
  - Required for: Claude models
- [ ] **Mistral AI API Key** - Get from https://console.mistral.ai/
  - Required for: Mistral models
- [ ] **Google API Key** - Get from https://makersuite.google.com/app/apikey
  - Required for: Gemini models

### OAuth Credentials (Optional - for social login)

- [ ] **Google OAuth** - Client ID and Secret from Google Cloud Console
- [ ] **GitHub OAuth** - Client ID and Secret from GitHub Developer Settings

## 📝 Configuration Steps

### 1. Install Dependencies

```bash
make install
# OR manually:
# cd frontend && npm install
# cd backend-node && npm install
# cd backend-python && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt
```

### 2. Start Infrastructure Services

```bash
make start-services
# OR manually:
# docker-compose up -d
```

This starts:

- PostgreSQL (port 5432)
- Redis (port 6379)

### 3. Configure Environment Variables

#### Frontend (`.env.local`)

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local and set:
# - NEXTAUTH_SECRET (generate a random string)
# - API keys if using OAuth
```

**Generate NEXTAUTH_SECRET:**

```bash
openssl rand -base64 32
```

#### Node.js Backend (`.env`)

```bash
cd backend-node
cp .env.example .env
# Edit .env and set:
# - DATABASE_URL (should work with docker-compose defaults)
# - NEXTAUTH_SECRET (same as frontend)
# - PYTHON_API_URL (default: http://localhost:8000)
```

#### Python Backend (`.env`)

```bash
cd backend-python
cp .env.example .env
# Edit .env and set:
# - At least ONE LLM API key (OPENAI_API_KEY, etc.)
# - REDIS_URL (default: redis://localhost:6379/0)
# - NODE_BACKEND_URL (default: http://localhost:4000)
```

### 4. Set Up Database

```bash
make setup-db
# OR manually:
# cd backend-node
# npx prisma generate
# npx prisma migrate dev
```

### 5. Start All Services

You'll need **4 separate terminals**:

**Terminal 1 - Frontend:**

```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

**Terminal 2 - Node.js Backend:**

```bash
cd backend-node
npm run dev
# Runs on http://localhost:4000
```

**Terminal 3 - Python Backend:**

```bash
cd backend-python
source venv/bin/activate  # On Windows: venv\Scripts\activate
uvicorn main:app --reload
# Runs on http://localhost:8000
```

**Terminal 4 - Celery Worker:**

```bash
cd backend-python
source venv/bin/activate
celery -A app.celery_app worker --loglevel=info
```

## 🧪 Testing the Setup

1. **Check Frontend**: http://localhost:3000
2. **Check Node.js API**: http://localhost:4000/health
3. **Check Python API**: http://localhost:8000/health
4. **Check Database**: `make db-studio` (opens Prisma Studio)

## 🐛 Troubleshooting

### Database Connection Issues

- Make sure Docker containers are running: `docker ps`
- Check DATABASE_URL in `backend-node/.env`
- Try: `docker-compose restart postgres`

### Redis Connection Issues

- Make sure Redis is running: `docker ps | grep redis`
- Check REDIS_URL in both backends
- Try: `docker-compose restart redis`

### Python Backend Issues

- Make sure virtual environment is activated
- Check that at least one LLM API key is set
- Verify Python version: `python --version` (should be 3.11+)

### Frontend Issues

- Make sure Node.js backend is running
- Check NEXT_PUBLIC_API_URL in `.env.local`
- Clear `.next` folder and rebuild if needed

## 📋 What's Already Done

✅ Project structure created
✅ All code files written
✅ Database schema defined
✅ API endpoints implemented
✅ Frontend components created
✅ Docker Compose configuration
✅ Makefile with helper commands
✅ Documentation

## 🚀 Next Steps After Setup

1. Create your first prompt
2. Test prompt execution
3. View results and metrics
4. Customize the UI as needed
