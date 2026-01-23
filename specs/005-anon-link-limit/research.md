# Research: Anonymous Link Creation Rate Limiting

## Decision: Storage Solution for Daily Creation Tracking

### Chosen Approach
Use a dedicated `anon_creation_tracking` table in SQLite for tracking anonymous link creation counts.

### Rationale

| Aspect | Consideration |
|--------|---------------|
| **Simplicity** | Single table, no external services needed |
| **Performance** | Indexed queries by (ip_address, date) are O(log n) |
| **Storage** | Minimal footprint - only 1 row per IP per day |
| **Consistency** | SQLite WAL mode handles concurrent writes |
| **Maintenance** | No TTL cleanup needed - counts reset naturally |

### Alternatives Considered

| Option | Why Not Chosen |
|--------|----------------|
| Query links table | Would require COUNT(*) on potentially large table; slower and more complex |
| Redis with TTL | Requires external service; overkill for 100 req/day limit |
| In-memory only | Lost on server restart; not persistent |

### Schema Design

```sql
CREATE TABLE IF NOT EXISTS anon_creation_tracking (
  ip_address TEXT NOT NULL,
  date TEXT NOT NULL,  -- YYYY-MM-DD format
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_address, date)
);

CREATE INDEX IF NOT EXISTS idx_anon_tracking_date ON anon_creation_tracking(date);
```

### IP Address Handling

- **IPv4**: Store as string (e.g., "192.168.1.1")
- **IPv6**: Store as string (e.g., "2001:db8::1")
- **X-Forwarded-For**: Use first public IP if behind proxy

### Race Condition Handling

- SQLite transactions ensure atomic increments
- Use `INSERT ... ON CONFLICT DO UPDATE` pattern
- No lost updates under WAL mode

## Implementation Pattern

```typescript
// Pseudocode for rate limit check
function checkRateLimit(ip: string, date: string): { allowed: boolean; currentCount: number } {
  const row = db.query(
    'SELECT count FROM anon_creation_tracking WHERE ip_address = ? AND date = ?',
    [ip, date]
  );
  
  if (!row || row.count < 100) {
    // Increment count
    db.execute(
      `INSERT INTO anon_creation_tracking (ip_address, date, count)
       VALUES (?, ?, 1)
       ON CONFLICT(ip_address, date) DO UPDATE SET count = count + 1`,
      [ip, date]
    );
    return { allowed: true, currentCount: (row?.count || 0) + 1 };
  }
  
  return { allowed: false, currentCount: row.count };
}
```
