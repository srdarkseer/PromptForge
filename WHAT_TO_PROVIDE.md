# What You Need to Provide

## 🔑 API Keys (Required for Testing)

### At Least One LLM Provider API Key:

1. **OpenAI** (Recommended for first-time setup)
   - Sign up at: https://platform.openai.com/
   - Get API key from: https://platform.openai.com/api-keys
   - Add to `backend-python/.env`: `OPENAI_API_KEY=sk-...`

2. **Anthropic** (Claude)
   - Sign up at: https://console.anthropic.com/
   - Get API key from dashboard
   - Add to `backend-python/.env`: `ANTHROPIC_API_KEY=sk-ant-...`

3. **Mistral AI**
   - Sign up at: https://console.mistral.ai/
   - Get API key from dashboard
   - Add to `backend-python/.env`: `MISTRAL_API_KEY=...`

4. **Google Gemini**
   - Get API key from: https://makersuite.google.com/app/apikey
   - Add to `backend-python/.env`: `GOOGLE_API_KEY=...`

## 🔐 Secrets to Generate

### NEXTAUTH_SECRET
Generate a random secret for NextAuth.js authentication:

```bash
# On Mac/Linux:
openssl rand -base64 32

# Or use any random string generator
```

**Use the SAME secret in:**
- `frontend/.env.local`: `NEXTAUTH_SECRET=your-generated-secret`
- `backend-node/.env`: `NEXTAUTH_SECRET=your-generated-secret`

## 📝 Environment Files to Create

### 1. Frontend (`frontend/.env.local`)
```bash
cd frontend
cp .env.example .env.local
# Then edit .env.local with your values
```

**Minimum required:**
- `NEXTAUTH_SECRET` (use the one you generated above)
- `NEXTAUTH_URL=http://localhost:3000`
- `NEXT_PUBLIC_API_URL=http://localhost:4000`

### 2. Node.js Backend (`backend-node/.env`)
```bash
cd backend-node
cp .env.example .env
# Then edit .env with your values
```

**Minimum required:**
- `DATABASE_URL=postgresql://promptforge:promptforge@localhost:5432/promptforge?schema=public`
- `NEXTAUTH_SECRET` (same as frontend)
- `PORT=4000`
- `PYTHON_API_URL=http://localhost:8000`
- `REDIS_URL=redis://localhost:6379`

### 3. Python Backend (`backend-python/.env`)
```bash
cd backend-python
cp .env.example .env
# Then edit .env with your values
```

**Minimum required:**
- At least ONE LLM API key (see above)
- `REDIS_URL=redis://localhost:6379/0`
- `NODE_BACKEND_URL=http://localhost:4000`

## 🚀 Quick Start Steps

1. **Install dependencies:**
   ```bash
   make install
   ```

2. **Start Docker services (PostgreSQL & Redis):**
   ```bash
   make start-services
   ```

3. **Create environment files** (see above)

4. **Set up database:**
   ```bash
   make setup-db
   ```

5. **Start all services** (4 terminals):
   ```bash
   # Terminal 1
   make dev-frontend
   
   # Terminal 2
   make dev-backend
   
   # Terminal 3
   cd backend-python
   source venv/bin/activate
   uvicorn main:app --reload
   
   # Terminal 4
   cd backend-python
   source venv/bin/activate
   celery -A app.celery_app worker --loglevel=info
   ```

## ✅ Optional: OAuth Providers

If you want social login (Google/GitHub), you'll also need:

### Google OAuth
1. Go to: https://console.cloud.google.com/
2. Create OAuth 2.0 credentials
3. Add to `frontend/.env.local`:
   - `GOOGLE_CLIENT_ID=...`
   - `GOOGLE_CLIENT_SECRET=...`

### GitHub OAuth
1. Go to: https://github.com/settings/developers
2. Create OAuth App
3. Add to `frontend/.env.local`:
   - `GITHUB_CLIENT_ID=...`
   - `GITHUB_CLIENT_SECRET=...`

## 📋 Summary

**Minimum to get started:**
1. ✅ Install Node.js, Python, Docker
2. ✅ Get at least ONE LLM API key (OpenAI recommended)
3. ✅ Generate NEXTAUTH_SECRET
4. ✅ Create 3 `.env` files with configuration
5. ✅ Run `make install` and `make start-services`
6. ✅ Run `make setup-db`
7. ✅ Start all 4 services

**That's it!** Everything else is already configured. 🎉

