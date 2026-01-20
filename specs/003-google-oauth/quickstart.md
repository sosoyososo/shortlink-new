# Quickstart: Google OAuth Authentication

## Prerequisites

1. **Node.js**: Version 18 or higher
2. **Google Cloud Console account**: With OAuth 2.0 credentials configured
3. **Existing shortlink-new project**: With Next.js 14+ setup

## Setup Steps

### 1. Install Dependencies

```bash
npm install next-auth
```

### 2. Configure Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to APIs & Services > Credentials
3. Create OAuth 2.0 Client ID
4. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy Client ID and Client Secret

### 3. Set Environment Variables

Create `.env.local`:

```bash
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

Generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### 4. Create Authentication Configuration

Create `lib/auth-options.ts`:

```typescript
import GoogleProvider from 'next-auth/providers/google';
import { NextAuthOptions } from 'next-auth';
import { getUserByGoogleId, createUser, updateUser } from '@/lib/db/users';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        const existingUser = getUserByGoogleId(user.id);
        if (!existingUser) {
          createUser({
            googleId: user.id,
            email: user.email!,
            name: user.name!,
            avatarUrl: user.image,
          });
        } else {
          updateUser(user.id, {
            email: user.email!,
            name: user.name!,
            avatarUrl: user.image,
          });
        }
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user?.email) {
        const dbUser = getUserByGoogleId(token.sub!);
        if (dbUser) {
          session.user.id = dbUser.id;
        }
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/dashboard`;
    },
  },
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
};
```

### 5. Create NextAuth Route Handler

Create `app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth-options';

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

### 6. Create Auth Provider Component

Create `components/auth-provider.tsx`:

```typescript
'use client';
import { SessionProvider } from 'next-auth/react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

Wrap your layout:

```typescript
// app/layout.tsx
import { AuthProvider } from '@/components/auth-provider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

### 7. Update User Database Functions

Create/update `lib/db/users.ts`:

```typescript
import { getDb } from './index';
import type { User } from '@/types';

export function getUserByGoogleId(googleId: string): User | null {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE google_id = ?').get(googleId) as User | null;
}

export function getUserByEmail(email: string): User | null {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | null;
}

export function createUser(data: CreateUserData): User {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO users (google_id, email, name, avatar_url)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(data.googleId, data.email, data.name, data.avatarUrl || null);
  return { id: result.lastInsertRowid as number, ...data, created_at: new Date().toISOString() };
}

export function updateUser(googleId: string, data: UpdateUserData): boolean {
  const db = getDb();
  // Update user by google_id
}
```

### 8. Create Login Page

Create `app/login/page.tsx`:

```typescript
'use client';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Sign in to Shortlink</h1>
        <Button onClick={() => signIn('google')}>
          Sign in with Google
        </Button>
      </div>
    </div>
  );
}
```

### 9. Protect Routes with Middleware

Create `middleware.ts` in project root:

```typescript
export { default } from 'next-auth/middleware';

export const config = {
  matcher: ['/dashboard/:path*', '/links/:path*'],
};
```

### 10. Update Types

Add to `types/index.ts`:

```typescript
export interface User {
  id: number;
  google_id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}
```

## Verification

1. Start the dev server: `npm run dev`
2. Visit `/login`
3. Click "Sign in with Google"
4. Complete Google OAuth flow
5. Verify redirect to dashboard
6. Check session persists after browser refresh
