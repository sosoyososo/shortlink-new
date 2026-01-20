# Data Model: Google OAuth Authentication

## User Entity

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Internal database ID |
| `google_id` | TEXT | UNIQUE, NOT NULL | Google account ID from OAuth |
| `email` | TEXT | UNIQUE, NOT NULL | User's Google email |
| `name` | TEXT | NOT NULL | Display name from Google |
| `avatar_url` | TEXT | NULLABLE | Profile picture URL from Google |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Account creation timestamp |

### Relationships

- One-to-Many: User → ShortLinks (user can create multiple links)

### Indexes

```sql
CREATE UNIQUE INDEX idx_users_google_id ON users(google_id);
CREATE UNIQUE INDEX idx_users_email ON users(email);
```

## Database Schema Migration

### Option 1: Modify Existing Table (If keeping existing users)

```sql
-- Add Google OAuth columns to existing users table
ALTER TABLE users ADD COLUMN google_id TEXT UNIQUE;
ALTER TABLE users ADD COLUMN name TEXT;
ALTER TABLE users ADD COLUMN avatar_url TEXT;
-- password_hash becomes optional for OAuth users
```

### Option 2: Create Fresh Table (OAuth-only)

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  google_id TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_users_google_id ON users(google_id);
CREATE UNIQUE INDEX idx_users_email ON users(email);
```

**Recommendation**: Option 2 for clean implementation since this is OAuth-only.

## TypeScript Interfaces

```typescript
export interface User {
  id: number;        // INTEGER PRIMARY KEY AUTOINCREMENT
  google_id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}

export interface CreateUserData {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}
```

## Session Data (NextAuth.js JWT)

NextAuth stores the following in the JWT token:

```typescript
interface JWTPayload {
  sub: string;          // Google user ID
  email: string;        // User email
  name: string;         // Display name
  picture?: string;     // Avatar URL
  iat: number;          // Issued at timestamp
  exp: number;          // Expiration timestamp
}
```

Session exposed to client:

```typescript
interface Session {
  user: {
    id: number;         // Database user ID
    email: string;
    name: string;
    image?: string;
  };
}
```
