# PromptForge Node.js Backend

Express API server for prompt CRUD operations, versioning, and test orchestration.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database URL and other settings
   ```

3. Generate Prisma client:
   ```bash
   npm run db:generate
   ```

4. Run database migrations:
   ```bash
   npm run db:migrate
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Prompts
- `GET /api/prompts` - List all prompts
- `GET /api/prompts/:id` - Get prompt by ID
- `POST /api/prompts` - Create a new prompt
- `PUT /api/prompts/:id` - Update prompt (creates new version)
- `DELETE /api/prompts/:id` - Delete prompt

### Test Runs
- `GET /api/test-runs` - List all test runs
- `GET /api/test-runs/:id` - Get test run by ID
- `POST /api/test-runs` - Create a new test run
- `PATCH /api/test-runs/:id` - Update test run status/results

## Database

Uses Prisma ORM with PostgreSQL. The schema is defined in `prisma/schema.prisma`.

### Running Migrations
```bash
npm run db:migrate
```

### Prisma Studio
```bash
npm run db:studio
```

