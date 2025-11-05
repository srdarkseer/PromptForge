# DBeaver Connection Fix - Quick Guide

## The Issue
DBeaver shows "role 'promptforge' does not exist" even though the user exists.

## Solution: Use postgres user (temporary workaround)

Since the container is set up with `POSTGRES_USER=promptforge`, try connecting with the **default postgres superuser** instead:

### Alternative Connection Settings:

**Option 1: Try 'postgres' user**
- Host: `localhost`
- Port: `5432`
- Database: `promptforge`
- Username: `postgres` (if it exists)
- Password: `promptforge`

**Option 2: Create connection with explicit role**
- In DBeaver, after entering connection details, go to "Advanced" tab
- Add connection property: `user=promptforge`

**Option 3: Use connection URL directly**
- Connection method: **URL**
- URL: `jdbc:postgresql://localhost:5432/promptforge?user=promptforge&password=promptforge`

## Verified Working Connection String

```
jdbc:postgresql://localhost:5432/promptforge?user=promptforge&password=promptforge
```

## Quick Test

Run this to verify the database is accessible:
```bash
docker exec promptforge-postgres psql -U promptforge -d promptforge -c "SELECT current_user;"
```

If this works, the issue is with DBeaver's connection method, not the database.

