# Implementation Plan: Anonymous Link Creation Rate Limiting

**Branch**: `005-anon-link-limit` | **Date**: 2026-01-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/005-anon-link-limit/spec.md`

## Summary

Implement daily rate limiting for anonymous short link creation:
- Limit: 100 links per IP address per day
- Storage: Dedicated `anon_creation_tracking` SQLite table
- Behavior: Block 101st creation, prompt to login
- Technology: Next.js API routes, SQLite with better-sqlite3

## Technical Context

**Language/Version**: TypeScript 5.x (Next.js 15)  
**Primary Dependencies**: better-sqlite3 (SQLite), Next.js App Router  
**Storage**: SQLite (existing) + new `anon_creation_tracking` table  
**Testing**: Jest/Vitest (TBD)  
**Target Platform**: Linux server (Node.js 18+)  
**Project Type**: Web application (Next.js App Router)  
**Performance Goals**: <50ms p95 for rate limit check  
**Constraints**: No external services; keep it simple  
**Scale/Scope**: MVP feature, low traffic expectation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**No constitution violations detected** - feature follows existing patterns:
- Single SQLite table addition (matches existing db schema style)
- API route modification (existing pattern in `app/api/links/route.ts`)
- No new external dependencies

## Project Structure

### Documentation (this feature)

```text
specs/005-anon-link-limit/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── spec.md              # Feature specification
├── data-model.md        # Phase 1 output (inlined below)
├── quickstart.md        # Phase 1 output (inlined below)
├── contracts/           # API contracts
│   └── create-link.yaml
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
app/
├── api/links/route.ts   # Modify: add rate limit check
lib/
├── db/
│   ├── index.ts         # Modify: add anon_creation_tracking table
│   └── rate-limit.ts    # NEW: rate limiting logic
types/
└── index.ts             # Modify: add RateLimitResult type
```

**Structure Decision**: Feature follows existing Next.js + SQLite patterns. New `rate-limit.ts` module in `lib/db/` for rate limiting logic.

## Phase 0: Research Complete

Research findings documented in `research.md`:
- Storage: Dedicated table with (ip_address, date) primary key
- Schema: `anon_creation_tracking(ip_address, date, count)`
- Pattern: `INSERT ON CONFLICT DO UPDATE` for atomic increments
- IP handling: Support IPv4/IPv6, use X-Forwarded-For for proxied requests

## Phase 1: Design

### Data Model

```typescript
// New type in types/index.ts
interface RateLimitResult {
  allowed: boolean;
  currentCount: number;
  limit: number;
  resetDate: string; // ISO date string for next reset
}
```

### Database Schema (add to lib/db/index.ts)

```sql
CREATE TABLE IF NOT EXISTS anon_creation_tracking (
  ip_address TEXT NOT NULL,
  date TEXT NOT NULL,  -- YYYY-MM-DD format
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_address, date)
);

-- Index for date-based cleanup queries (future)
CREATE INDEX IF NOT EXISTS idx_anon_tracking_date ON anon_creation_tracking(date);
```

### API Contract

**Endpoint**: `POST /api/links`

**Additional Response Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 2026-01-24T00:00:00Z
```

**Rate Limited Response (429)**:
```json
{
  "error": "Daily limit exceeded",
  "message": "You have reached the maximum of 100 anonymous links per day. Please log in to continue.",
  "loginUrl": "/login",
  "retryAfter": "2026-01-24T00:00:00Z"
}
```

### Implementation Files

| File | Action | Description |
|------|--------|-------------|
| `lib/db/rate-limit.ts` | NEW | Rate limit check/increment logic |
| `lib/db/index.ts` | MODIFY | Add anon_creation_tracking table |
| `types/index.ts` | MODIFY | Add RateLimitResult type |
| `app/api/links/route.ts` | MODIFY | Add rate limit check before link creation |

### Quickstart

```bash
# Database migration (auto-run on server start)
npm run dev

# Test rate limiting
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"original_url":"https://example.com"}'
# Repeat 100 times, 101st should return 429
```

## Complexity Tracking

> **No complexity violations requiring justification**
