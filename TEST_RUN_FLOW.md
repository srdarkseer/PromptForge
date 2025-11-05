# Test Run Execution Flow

## How Test Runs Work

1. **User clicks "Run Test"** in the frontend
   - Frontend sends POST to `/api/test-runs` with promptId and input

2. **Node.js Backend creates test run**
   - Creates test run record with status `PENDING`
   - Returns test run ID to frontend

3. **Node.js Backend queues execution**
   - Calls Python backend `/api/execute` endpoint
   - Python backend queues job to Celery

4. **Celery Worker processes the job**
   - Executes the prompt using LLM provider (OpenAI, Anthropic, etc.)
   - Calculates metrics (latency, cost, quality)
   - Updates test run status via PATCH to Node.js backend

5. **Frontend polls for results**
   - Polls `/api/test-runs/:id` every 3 seconds
   - Stops when status is `COMPLETED`, `FAILED`, or `CANCELLED`

## Current Status

✅ **Working:**
- Test run creation
- Polling mechanism
- PATCH endpoint for updates

⚠️ **Needs Configuration:**
- LLM API keys (OpenAI, Anthropic, etc.) in `.env` files
- Python backend needs API keys to execute prompts

## To Make Test Runs Complete:

1. **Add API keys to `backend-python/.env`:**
   ```env
   OPENAI_API_KEY=sk-your-key-here
   ANTHROPIC_API_KEY=your-key-here
   # etc.
   ```

2. **Restart Python backend:**
   ```bash
   docker-compose restart backend-python celery-worker
   ```

3. **Test runs will now:**
   - Execute prompts via LLM
   - Return results with metrics
   - Update status to COMPLETED

## If Python Backend is Not Available:

Test runs will stay in `PENDING` status. The system is designed to:
- Create test runs even if Python backend fails
- Allow manual status updates
- Log errors without breaking the flow

