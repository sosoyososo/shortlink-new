# Data Model: Short Link Generation and Analytics Website

## Entities

### User

Represents a registered user account.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY, UUID | Unique user identifier |
| email | TEXT | UNIQUE, NOT NULL, max 255 chars | User email address |
| password_hash | TEXT | NOT NULL, min 60 chars (bcrypt) | Hashed password |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Account creation time |

**Indexes**: `idx_users_email` (unique)

---

### ShortLink

Represents a shortened URL created by a user.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY, UUID | Unique link identifier |
| code | TEXT | UNIQUE, NOT NULL, 6-10 chars, alphanumeric | Short code (e.g., "abc123") |
| original_url | TEXT | NOT NULL, max 2048 chars | Target URL |
| user_id | TEXT | NOT NULL, FOREIGN KEY | Link owner |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Link creation time |

**Indexes**:
- `idx_short_links_code` (unique)
- `idx_short_links_user_id` (for user's links)

**Validation Rules**:
- URL must be valid HTTP/HTTPS scheme
- Code must be unique across all links

---

### LinkParameter

Represents configured parameters for a short link.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY, UUID | Unique parameter identifier |
| link_id | TEXT | NOT NULL, FOREIGN KEY | Parent link |
| name | TEXT | NOT NULL, max 50 chars | Parameter name (e.g., "utm_source") |
| value | TEXT | NOT NULL, max 200 chars | Parameter value (e.g., "twitter") |
| sort_order | INTEGER | NOT NULL, 0-4 | Position for ordering |

**Indexes**: `idx_link_parameters_link_id`

**Validation Rules**:
- Max 5 parameters per link (0-4 sort_order)
- Name must be unique per link
- Sort order must be unique per link

---

### LinkVisit

Records each visit to a short link.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY, UUID | Unique visit identifier |
| link_id | TEXT | NOT NULL, FOREIGN KEY | Visited link |
| fingerprint | TEXT | NOT NULL | User identifier (IP+UA hash) |
| params | TEXT | max 1000 chars | Query string or configured params |
| referer | TEXT | max 2048 chars | HTTP Referer header |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Visit timestamp |

**Indexes**:
- `idx_link_visits_link_id` (for analytics queries)
- `idx_link_visits_fingerprint` (for unique user count)

**Validation Rules**:
- params stored as JSON string: `{"key1":"val1","key2":"val2"}`

---

## Entity Relationships

```
User
  ├── 1:N ShortLink (user_id)
  │     └── 1:N LinkParameter (link_id)
  │     └── 1:N LinkVisit (link_id)
```

- One User has Many ShortLinks
- One ShortLink has Many LinkParameters (max 5)
- One ShortLink has Many LinkVisits

---

## Database Schema (SQLite)

```sql
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ShortLinks table
CREATE TABLE short_links (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_short_links_code ON short_links(code);
CREATE INDEX IF NOT EXISTS idx_short_links_user_id ON short_links(user_id);

-- LinkParameters table
CREATE TABLE link_parameters (
  id TEXT PRIMARY KEY,
  link_id TEXT NOT NULL,
  name TEXT NOT NULL,
  value TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  FOREIGN KEY (link_id) REFERENCES short_links(id) ON DELETE CASCADE,
  UNIQUE(link_id, name),
  UNIQUE(link_id, sort_order),
  CHECK (sort_order >= 0 AND sort_order <= 4)
);

CREATE INDEX IF NOT EXISTS idx_link_parameters_link_id ON link_parameters(link_id);

-- LinkVisits table
CREATE TABLE link_visits (
  id TEXT PRIMARY KEY,
  link_id TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  params TEXT,
  referer TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (link_id) REFERENCES short_links(id)
);

CREATE INDEX IF NOT EXISTS idx_link_visits_link_id ON link_visits(link_id);
CREATE INDEX IF NOT EXISTS idx_link_visits_fingerprint ON link_visits(fingerprint);
```

---

## Analytics Queries

### Total Visits for a Link

```sql
SELECT COUNT(*) as total_visits
FROM link_visits
WHERE link_id = ?;
```

### Unique Users for a Link

```sql
SELECT COUNT(DISTINCT fingerprint) as unique_users
FROM link_visits
WHERE link_id = ?;
```

### Visits by Parameter Combinations

```sql
SELECT
  params,
  COUNT(*) as visit_count
FROM link_visits
WHERE link_id = ?
  AND params IS NOT NULL
GROUP BY params
ORDER BY visit_count DESC;
```

### Visits Over Time (Daily)

```sql
SELECT
  DATE(created_at) as date,
  COUNT(*) as visits,
  COUNT(DISTINCT fingerprint) as unique_users
FROM link_visits
WHERE link_id = ?
GROUP BY DATE(created_at)
ORDER BY date DESC
LIMIT 30;
```

---

## TypeScript Interfaces

```typescript
// types/index.ts

export interface User {
  id: string
  email: string
  password_hash: string
  created_at: string
}

export interface ShortLink {
  id: string
  code: string
  original_url: string
  user_id: string
  created_at: string
}

export interface LinkParameter {
  id: string
  link_id: string
  name: string
  value: string
  sort_order: number
}

export interface LinkVisit {
  id: string
  link_id: string
  fingerprint: string
  params: string | null
  referer: string | null
  created_at: string
}

export interface LinkWithParams extends ShortLink {
  parameters: LinkParameter[]
}

export interface LinkAnalytics {
  total_visits: number
  unique_users: number
  visits_by_params: { params: string; count: number }[]
  daily_stats: { date: string; visits: number; unique_users: number }[]
}
```
