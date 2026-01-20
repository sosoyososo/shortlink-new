# Implementation Plan: Google OAuth Authentication

**Branch**: `003-google-oauth` | **Date**: 2026-01-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/003-google-oauth/spec.md`

## Summary

Implement Google OAuth authentication using NextAuth.js v4, replacing the existing email/password auth. Users will sign in with their Google account, with automatic account creation on first login. Session managed via JWT tokens stored in secure cookies.

## Technical Context

| Aspect | Choice | Rationale |
|--------|--------|-----------|
| **Language/Version** | TypeScript 5.x | Project standard |
| **Primary Dependencies** | next-auth v4 | Official Next.js auth solution |
| **Storage** | SQLite (better-sqlite3) | Existing project uses SQLite |
| **Testing** | Jest (existing) | Consistent with project |
| **Target Platform** | Next.js App Router | Project architecture |
| **Session Strategy** | JWT | Stateless, secure, scalable |
| **User ID Strategy** | Integer AUTOINCREMENT | Aligns with original shortlink |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Library-First**: Using NextAuth.js (well-tested library) instead of custom OAuth implementation
- **Simplicity**: Single Google OAuth provider - no unnecessary complexity
- **No Technology Leakage**: Specification remains technology-agnostic

## Project Structure

### Documentation (this feature)

```text
specs/003-google-oauth/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api.yaml         # API contracts
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (shortlink-new)

```text
app/
├── api/auth/[...nextauth]/route.ts    # NextAuth handler
├── login/page.tsx                     # Login UI
├── dashboard/layout.tsx               # Protected layout
└── layout.tsx                         # Root with AuthProvider

lib/
├── auth-options.ts                    # NextAuth config
└── db/
    └── users.ts                       # User database operations

components/
└── auth-provider.tsx                  # Session provider wrapper

types/
└── index.ts                           # Updated User type

middleware.ts                          # Route protection
```

**Structure Decision**: Following existing shortlink-new project structure with NextAuth.js App Router conventions.

## Complexity Tracking

> Not applicable - no constitution violations.

## Design Decisions Summary

1. **NextAuth.js v4**: Official, secure, well-maintained
2. **JWT Sessions**: Stateless, no DB lookups, scalable
3. **Auto User Creation**: On first Google login
4. **Google ID as Identifier**: Consistent with original shortlink project
5. **Middleware Protection**: Simplest route protection pattern

## Next Steps

1. Run `/speckit.tasks` to generate implementation tasks
2. Execute tasks in order:
   - Install next-auth dependency
   - Create/update database schema
   - Implement auth-options.ts
   - Create NextAuth route handler
   - Create login page UI
   - Add middleware for route protection
   - Update types and integration
