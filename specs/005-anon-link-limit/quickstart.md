# Quickstart: Anonymous Link Rate Limiting

## Overview

This feature adds daily rate limiting (100 links/day) for anonymous users creating short links.

## Changes Summary

| Component | Change |
|-----------|--------|
| Database | New `anon_creation_tracking` table |
| API | Rate limit check in `/api/links` |
| Headers | New rate limit response headers |

## Database Setup

The table is created automatically when the server starts:

```typescript
// In lib/db/index.ts (already in initDb)
database.exec(`
  CREATE TABLE IF NOT EXISTS anon_creation_tracking (
    ip_address TEXT NOT NULL,
    date TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (ip_address, date)
  );
`);
```

## Testing Rate Limiting

### Manual Test

```bash
# Create links until limit reached
for i in {1..101}; do
  curl -s -X POST http://localhost:3000/api/links \
    -H "Content-Type: application/json" \
    -d "{\"original_url\":\"https://example.com/page$i\"}" \
    | jq '.error // "success"'
done
```

Expected: First 100 return success, 101st returns:
```json
{
  "error": "Daily limit exceeded",
  "message": "You have reached the maximum of 100 anonymous links per day...",
  "loginUrl": "/login"
}
```

### Check Rate Limit Headers

```bash
curl -i -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"original_url":"https://example.com"}' \
  | grep -i "x-ratelimit"
```

Expected headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 2026-01-24T00:00:00.000Z
```

## Implementation Files

```
lib/db/
├── index.ts      # Table schema (modify)
└── rate-limit.ts # NEW: Rate limit logic

app/api/links/
└── route.ts      # Add rate limit check (modify)

types/
└── index.ts      # Add RateLimitResult (modify)
```

## Configuration

No configuration needed - hardcoded limits:
- Daily limit: 100 links
- Reset time: 00:00 server time
