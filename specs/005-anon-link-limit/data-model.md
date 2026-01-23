# Data Model: Anonymous Link Creation Rate Limiting

## New Entities

### `anon_creation_tracking`

Tracks the number of anonymous links created by an IP address per day.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `ip_address` | TEXT | NOT NULL | Visitor's IP address (IPv4 or IPv6) |
| `date` | TEXT | NOT NULL | Calendar date in YYYY-MM-DD format |
| `count` | INTEGER | NOT NULL DEFAULT 0 | Number of links created today |

**Primary Key**: `(ip_address, date)` - one row per IP per day

**Indexes**:
- `PRIMARY KEY` on `(ip_address, date)` - for rate limit checks
- `idx_anon_tracking_date` on `date` - for cleanup queries

## Modified Types

### `types/index.ts` - Additions

```typescript
interface RateLimitResult {
  allowed: boolean;           // Whether creation is allowed
  currentCount: number;       // Current daily count
  limit: number;              // Daily limit (100)
  resetDate: string;          // ISO datetime when limit resets
}

interface RateLimitHeaders {
  'X-RateLimit-Limit': string;
  'X-RateLimit-Remaining': string;
  'X-RateLimit-Reset': string;
}
```

## Entity Relationships

```
anon_creation_tracking
├── ip_address → [External: visitor IP]
├── date → [External: calendar]
└── count → derived from link creations
```

No foreign key relationships - this is a tracking table only.

## Validation Rules

- `ip_address`: Non-empty string, valid IPv4 or IPv6 format
- `date`: YYYY-MM-DD format, matches server date
- `count`: Integer 0-100 (application enforced, not DB constraint)

## State Transitions

```
(count = 0) → [create link] → (count = 1)
(count = 99) → [create link] → (count = 100) → [BLOCKED]
```

## Data Retention

- Rows created automatically on first link creation
- No manual cleanup needed - new day creates new row
- Optional: Periodic cleanup of old rows (>30 days) for storage management
