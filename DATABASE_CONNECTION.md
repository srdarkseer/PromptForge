# Database Connection Guide

## PostgreSQL Connection Details

### Connection Parameters

**Host:** `localhost` (or `127.0.0.1`)  
**Port:** `5432`  
**Database:** `promptforge`  
**Username:** `promptforge`  
**Password:** `promptforge`  
**Schema:** `public`

### Connection String Format

**PostgreSQL URL:**
```
postgresql://promptforge:promptforge@localhost:5432/promptforge
```

**JDBC URL (for DBeaver/IntelliJ/etc):**
```
jdbc:postgresql://localhost:5432/promptforge
```

## DBeaver Setup Instructions

### Step 1: Create New Connection
1. Open DBeaver
2. Click **New Database Connection** (or `Cmd+Shift+N` / `Ctrl+Shift+N`)
3. Select **PostgreSQL** from the list

### Step 2: Configure Connection
Fill in the following details:

- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `promptforge`
- **Username:** `promptforge`
- **Password:** `promptforge`
- **Show all databases:** Unchecked (optional)

### Step 3: Test Connection
1. Click **Test Connection** button
2. If prompted, download the PostgreSQL driver (DBeaver will auto-download)
3. Click **Finish**

### Step 4: Connect
- Double-click the connection to connect
- Browse the `promptforge` database

## Database Schema

The database contains the following tables:

- **users** - User accounts and authentication
- **accounts** - OAuth provider accounts
- **sessions** - User sessions
- **verification_tokens** - Email verification tokens
- **prompts** - Prompt templates and configurations
- **prompt_versions** - Version history of prompts
- **test_runs** - Test execution results
- **test_suites** - Test case collections
- **evaluation_results** - LLM output evaluation metrics

## Quick Connection Test

You can test the connection from the command line:

```bash
# Using Docker exec
docker exec -it promptforge-postgres psql -U promptforge -d promptforge

# Using psql (if installed locally)
psql -h localhost -U promptforge -d promptforge
```

## Troubleshooting

### "Role does not exist" Error

If you get `FATAL: role "promptforge" does not exist`:

1. **Verify the container is running:**
   ```bash
   docker ps | grep postgres
   ```

2. **Check if the user exists:**
   ```bash
   docker exec promptforge-postgres psql -U promptforge -d postgres -c "\du"
   ```

3. **If the user doesn't exist, recreate the container:**
   ```bash
   docker-compose down -v  # Removes volumes too
   docker-compose up -d postgres
   ```

4. **Verify connection details in DBeaver:**
   - Make sure **Username** is exactly `promptforge` (not truncated)
   - Make sure **Password** is exactly `promptforge`
   - Make sure **Host** is `localhost` (not `127.0.0.1` if that causes issues)
   - Try using **Host** connection instead of **URL**

5. **Alternative: Use Host connection method:**
   - In DBeaver, select "Connect by: **Host**" (not URL)
   - Fill in: Host: `localhost`, Port: `5432`, Database: `promptforge`
   - Username: `promptforge`, Password: `promptforge`

### Connection Refused
- Make sure Docker containers are running: `docker ps`
- Check if PostgreSQL container is healthy: `docker ps | grep postgres`

### Authentication Failed
- Verify password is `promptforge` (matches docker-compose.yml)
- Check if database exists: `docker exec promptforge-postgres psql -U promptforge -l`

### Port Already in Use
- Check if something else is using port 5432: `lsof -i :5432`
- Stop conflicting services or change port in docker-compose.yml

## Alternative Connection Methods

### pgAdmin
Same connection details as above.

### VS Code Extensions
- **PostgreSQL** extension
- **SQLTools** with PostgreSQL driver

### Connection String for Various Tools

**Prisma (already configured):**
```
DATABASE_URL="postgresql://promptforge:promptforge@localhost:5432/promptforge?schema=public"
```

**SQLAlchemy (Python):**
```python
"postgresql://promptforge:promptforge@localhost:5432/promptforge"
```

**Node.js (pg library):**
```javascript
{
  host: 'localhost',
  port: 5432,
  database: 'promptforge',
  user: 'promptforge',
  password: 'promptforge'
}
```

## Security Note

⚠️ **Important:** These are development credentials. For production:
- Use strong passwords
- Enable SSL/TLS
- Use environment variables for credentials
- Restrict network access

