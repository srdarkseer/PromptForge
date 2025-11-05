# DBeaver Connection Solution

## Problem
You're getting "role 'promptforge' does not exist" because DBeaver is connecting to a **local PostgreSQL instance** instead of the Docker container.

## Solution Options

### Option 1: Use Different Port (Recommended)
Change Docker to use port 5433 instead of 5432:

1. Edit `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"  # Changed from 5432:5432
   ```

2. Restart:
   ```bash
   docker-compose restart postgres
   ```

3. Connect in DBeaver with:
   - Port: `5433`
   - Everything else same

### Option 2: Stop Local PostgreSQL
```bash
# Check if PostgreSQL is running locally
brew services list | grep postgresql

# Stop it
brew services stop postgresql
# OR
sudo launchctl unload /Library/LaunchDaemons/com.edb.launchd.postgresql-*.plist
```

### Option 3: Use Full JDBC URL with explicit parameters
In DBeaver, use URL connection method:
```
jdbc:postgresql://localhost:5432/promptforge?user=promptforge&password=promptforge
```

## Quick Test
Verify which PostgreSQL you're connecting to:
```bash
# Docker container (should show promptforge user)
docker exec promptforge-postgres psql -U promptforge -d promptforge -c "\du"

# Local PostgreSQL (might not have promptforge user)
psql -h localhost -p 5432 -U postgres -l
```

## Recommended: Use Port 5433
This avoids conflicts with local PostgreSQL installations.
