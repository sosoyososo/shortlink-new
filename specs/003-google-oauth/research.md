# Research: Google OAuth Authentication with NextAuth.js

## Decision: Use NextAuth.js v4 with Google Provider

### Rationale

1. **Industry Standard**: NextAuth.js is the official authentication solution for Next.js, widely adopted and well-maintained.
2. **Security**: Built-in security features including CSRF protection, encrypted sessions, and secure cookie handling.
3. **Simplicity**: Google Provider handles OAuth flow, token exchange, and refresh automatically.
4. **Integration**: Native support for Next.js App Router with Server Components.

### Alternatives Considered

| Option | Why Not Chosen |
|--------|----------------|
| Custom OAuth implementation | Higher complexity, security risks, reinventing the wheel |
| Auth0 | Additional cost, vendor lock-in, overkill for single-provider |
| Firebase Auth | Adds Firebase dependency, not needed for simple OAuth |

### Key Technical Decisions

#### Session Strategy: JWT

- JWT allows stateless sessions
- Token stored in encrypted, HttpOnly cookie
- No database lookups required for session validation
- Configurable expiration (7 days default)

#### User Schema Decision

**Reference from original shortlink project:**
- `google_id` (TEXT UNIQUE) - Primary identifier from Google
- `email` (TEXT NOT NULL) - User's Google email
- `name` (TEXT NOT NULL) - Display name from Google
- `avatar_url` (TEXT) - Profile picture URL
- `created_at` (DATETIME) - Account creation timestamp

**Current shortlink-new project uses UUID:**
- `id` (TEXT PRIMARY KEY UUID)
- `email`, `password_hash`, etc.

**Decision**: Align with original shortlink for consistency since both projects are related. Use `google_id` as primary identifier, auto-increment integer for database ID.

#### Callback URLs for Google OAuth

```
Development: http://localhost:3000/api/auth/callback/google
Production:  https://[domain]/api/auth/callback/google
```

### Environment Variables Required

```bash
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
NEXTAUTH_URL=http://localhost:3000  # or production URL
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
```

### NextAuth.js Configuration Pattern

```typescript
// auth-options.ts (similar to original shortlink)
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    signIn: async ({ user, account }) => {
      // Auto-create user on first login
      // Update user info on subsequent logins
    },
    session: async ({ session, token }) => {
      // Add user ID to session
    },
    redirect: async ({ url, baseUrl }) => {
      // Handle post-login redirects
    },
  },
  session: { strategy: 'jwt' },
};
```

### Database Migration Needed

Current users table in shortlink-new:
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

Required changes for Google OAuth:
1. Add `google_id TEXT UNIQUE` column
2. Add `name TEXT` column
3. Add `avatar_url TEXT` column
4. Make `password_hash` nullable (not needed for OAuth users)
5. Create unique index on `google_id`

Or create a new users table if migrating from password-based to OAuth-only.
