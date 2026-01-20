# Implementation Plan: Short Link Generation and Analytics Website

**Branch**: `001-short-link` | **Date**: 2026-01-20 | **Spec**: [link](spec.md)
**Input**: Feature specification from `/specs/001-short-link/spec.md`

## Summary

A short link generation and analytics website built with Next.js, Tailwind CSS, SQLite, and shadcn/ui. Features include user authentication, short link creation with QR codes, parameter tracking (up to 5 params), and visit analytics (total visits and unique users identified by IP + User-Agent).

## Technical Context

**Language/Version**: TypeScript 5.x / Next.js 14+ (App Router) |
**Primary Dependencies**: Next.js, Tailwind CSS, shadcn/ui, better-sqlite3, bcryptjs, qrcode |
**Storage**: SQLite with better-sqlite3 |
**Testing**: Jest + React Testing Library |
**Target Platform**: Linux server (Node.js 18+) |
**Project Type**: Web application (Next.js full-stack) |
**Performance Goals**: Redirect <2s, analytics load <3s |
**Constraints**: MVP scope, single server deployment, no OAuth for MVP |
**Scale/Scope**: Single-user to small team usage, SQLite suitable for MVP |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No constitution violations - using default stack as specified.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
app/                              # Next.js App Router
├── (auth)/                       # Auth routes group
│   ├── login/
│   ├── register/
│   └── layout.tsx
├── (dashboard)/                  # Dashboard routes group
│   ├── links/
│   │   ├── page.tsx             # Link list
│   │   ├── [code]/              # Link details + analytics
│   │   │   ├── page.tsx
│   │   │   └── qr-code/
│   │   └── create/
│   │       └── page.tsx
│   ├── layout.tsx
│   └── page.tsx                  # Dashboard home
├── api/
│   ├── links/
│   │   ├── route.ts             # POST - create link
│   │   └── [code]/
│   │       ├── route.ts         # GET - link details
│   │       └── qr-code/
│   │           └── route.ts     # GET - QR code image
│   ├── auth/
│   │   ├── register/route.ts
│   │   ├── login/route.ts
│   │   └── logout/route.ts
│   └── visits/                  # Internal tracking
├── [code]/                       # Public redirect route
│   └── page.tsx                  # Redirect + track visit
├── sitemap.ts
└── layout.tsx

components/
├── ui/                          # shadcn/ui components
├── auth-form.tsx
├── link-card.tsx
├── link-form.tsx
├── analytics-chart.tsx
└── qr-code-display.tsx

lib/
├── db/
│   └── index.ts                 # Database connection
├── auth.ts                      # Auth utilities
├── analytics.ts                 # Analytics calculations
└── qrcode.ts                    # QR code generation

types/
└── index.ts                     # TypeScript types

public/
├── robots.txt
└── sitemap.xml

tests/
├── unit/
├── integration/
└── e2e/
```

**Structure Decision**: Next.js App Router with route groups for auth and dashboard separation. API routes for backend functionality. Public redirect route at root level.

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

N/A - no violations.
