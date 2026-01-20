# Research: Short Link Generation and Analytics Website

## Decision: Next.js App Router Session Management

**Question**: How to implement secure session management with cookies in Next.js 14+ App Router?

**Decision**: Use Next.js middleware with HTTP-only cookies

**Rationale**:
- Next.js App Router uses middleware for route protection
- HTTP-only cookies prevent XSS attacks
- Simple email/password auth for MVP doesn't need complex JWT
- Server Actions for login/logout with cookie manipulation

**Implementation**:
```typescript
// lib/auth.ts
import { cookies } from 'next/headers'

export async function createSession(userId: string) {
  cookies().set('session', userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export async function getSession() {
  const cookieStore = cookies()
  return cookieStore.get('session')?.value
}
```

**Alternatives considered**:
- JWT in localStorage: Rejected (XSS vulnerability)
- NextAuth.js: Overkill for simple email/password MVP

---

## Decision: SEO Optimization in Next.js App Router

**Question**: How to implement SEO meta tags and sitemap in Next.js 14?

**Decision**: Use Next.js Metadata API + dynamic sitemap

**Rationale**:
- Built-in Metadata API is standard for App Router
- Server-side rendering ensures crawlers see content
- sitemap.xml and robots.txt for discoverability

**Implementation**:
```typescript
// app/layout.tsx
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'ShortLink - URL Shortener & Analytics',
    template: '%s | ShortLink',
  },
  description: 'Create short links and track visits with detailed analytics',
  openGraph: {
    title: 'ShortLink',
    description: 'URL Shortener & Analytics Platform',
    type: 'website',
  },
}

// app/sitemap.ts
import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://shortlink.example.com',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ]
}
```

---

## Decision: shadcn/ui Integration

**Question**: How to set up and use shadcn/ui with Next.js App Router?

**Decision**: Install shadcn/ui via CLI, use components with Tailwind

**Rationale**:
- shadcn/ui is copy-paste based, not a traditional npm package
- Full control over customization
- Works natively with Tailwind CSS
- Active maintenance and updates

**Implementation**:
```bash
npx shadcn@latest init
npx shadcn@latest add button input card dialog form table
```

**Components needed for MVP**:
- Button, Input, Card, Table, Dialog, Toast, Label, Form

---

## Decision: SQLite + better-sqlite3 with Next.js

**Question**: How to use SQLite in Next.js App Router without hot-reload issues?

**Decision**: Singleton pattern with better-sqlite3

**Rationale**:
- better-sqlite3 is synchronous, fast, and well-maintained
- Singleton prevents multiple connections during dev hot-reload
- Works in Edge Runtime for some deployments
- Simple file-based storage for MVP

**Implementation**:
```typescript
// lib/db/index.ts
import Database from 'better-sqlite3'
import path from 'path'

let db: Database.Database | null = null

export function getDb() {
  if (db) return db

  const dbPath = path.join(process.cwd(), 'data.db')
  db = new Database(dbPath)

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL')

  return db
}

// Initialize tables
export function initDb() {
  const database = getDb()

  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS short_links (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_short_links_code ON short_links(code);
  `)
}
```

---

## Decision: QR Code Generation in Next.js

**Question**: How to generate QR codes efficiently in Next.js?

**Decision**: Use `qrcode` npm package server-side, return as data URL

**Rationale**:
- `qrcode` is the most popular and well-maintained package
- Can generate data URLs or buffers
- Works in Node.js environment
- Customizable size, error correction

**Implementation**:
```typescript
// lib/qrcode.ts
import QRCode from 'qrcode'

export async function generateQRCode(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
  })
}

// Or as image response
export async function generateQRCodeBuffer(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
  })
}
```

**API route**:
```typescript
// app/api/links/[code]/qr-code/route.ts
import { generateQRCodeBuffer } from '@/lib/qrcode'
import { getLinkByCode } from '@/lib/db/links'

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  const link = await getLinkByCode(params.code)
  if (!link) return new Response('Not found', { status: 404 })

  const buffer = await generateQRCodeBuffer(link.original_url)

  return new Response(buffer, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
```

---

## Decision: Analytics Tracking - Unique Users

**Question**: How to reliably identify unique users for analytics?

**Decision**: Hash IP + User-Agent combination

**Rationale**:
- IP alone is unreliable (mobile networks, NAT)
- User-Agent alone is unreliable (browser updates, sync)
- Combined hash provides reasonable uniqueness
- Privacy-friendly (no storing raw PII)

**Implementation**:
```typescript
// lib/analytics.ts
import crypto from 'crypto'

export function identifyUser(ip: string, userAgent: string): string {
  const data = `${ip}:${userAgent}`
  return crypto.createHash('sha256').update(data).digest('hex')
}
```

**Visit tracking**:
```typescript
// Track visit with fingerprint
function trackVisit(linkId: string, fingerprint: string, params: Record<string, string>) {
  const db = getDb()

  db.prepare(`
    INSERT INTO link_visits (link_id, fingerprint, params, created_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
  `).run(linkId, fingerprint, JSON.stringify(params))
}
```

---

## Summary of Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Session | HTTP-only cookies | Security, simplicity |
| SEO | Next.js Metadata API | Built-in, server-rendered |
| UI | shadcn/ui + Tailwind | Customizable, modern |
| Database | better-sqlite3 | Fast, file-based, MVP suitable |
| QR Code | qrcode package | Popular, well-maintained |
| Analytics | IP+UA hash | Privacy-friendly uniqueness |
