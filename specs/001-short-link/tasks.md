# Implementation Tasks: Short Link Generation and Analytics Website

**Feature Branch**: `001-short-link`
**Generated**: 2026-01-20
**Plan**: [plan.md](plan.md) | **Spec**: [spec.md](spec.md)

## Summary

- **Total Tasks**: 32
- **User Stories**: 5 (US1-US5)
- **MVP Scope**: US1 + US4 (basic short link + auth)
- **Parallel Opportunities**: Database setup and types can be done concurrently

## Task Count by Story

| Story | Tasks | Priority |
|-------|-------|----------|
| US1 - Create & Share Links | 6 | P1 |
| US2 - Track Analytics | 4 | P1 |
| US3 - Generate QR Codes | 3 | P2 |
| US4 - User Auth | 5 | P1 |
| US5 - SEO Optimization | 4 | P2 |
| Setup/Foundational | 10 | - |

## Dependencies Graph

```
Phase 1 (Setup) ──────────────────────────────────────────────────────┐
    │                                                                │
    ├──► Phase 2 (Foundational) ────────────────────────────────────┤
    │         │                                                      │
    │         │                                                      │
    │         ├──► US4 (Auth) ──┐                                   │
    │         │                 │                                   │
    │         │                 └──► US1 (Links) ──┐                │
    │         │                                     │               │
    │         │                                     └──► US2 (Analytics)
    │         │                                                     │
    │         └──► US3 (QR Codes) ──► (after US1)                   │
    │                                                                │
    └──► US5 (SEO) ──► (can be done anytime, uses public pages) ────┘
```

## Parallel Execution Examples

1. **Setup tasks can run in parallel**:
   - T001 (project init) + T002 (install deps) + T003 (env setup)

2. **Foundational tasks can run in parallel**:
   - T006 (types) + T007 (db connection) + T008 (auth utilities)

3. **US1 and US4 can run in parallel after foundational**:
   - US4: T013-T017 (auth)
   - US1: T018-T023 (links)

---

## Phase 1: Project Setup

**Goal**: Initialize Next.js project with required dependencies

**Independent Test**: `npm run dev` starts without errors

### Tasks

- [ ] T001 Initialize Next.js 14 project with TypeScript in `/Users/karsa/proj/shortlink-new`
- [ ] T002 [P] Install dependencies: better-sqlite3, bcryptjs, qrcode, zod, nanoid
- [ ] T003 [P] Configure Tailwind CSS and shadcn/ui per quickstart.md
- [ ] T004 Create `.env.local` with DATABASE_URL, AUTH_SECRET, NEXT_PUBLIC_APP_URL
- [ ] T005 Create directory structure per plan.md (app/, components/, lib/, types/, tests/)

---

## Phase 2: Foundational Infrastructure

**Goal**: Set up database, types, and utilities used by all user stories

**Independent Test**: Database connection works and types compile without errors

### Tasks

- [ ] T006 Create TypeScript interfaces in `types/index.ts` per data-model.md
- [ ] T007 Implement database singleton in `lib/db/index.ts` with initDb()
- [ ] T008 Create database schema: users, short_links, link_parameters, link_visits tables
- [ ] T009 Implement URL validation utility in `lib/validation.ts` (zod schema)
- [ ] T010 [P] Implement user fingerprinting utility in `lib/analytics.ts` (IP+UA hash)
- [ ] T011 [P] Create error handling utilities in `lib/errors.ts` (ApiError class)

---

## Phase 3: User Story 4 - User Authentication

**Priority**: P1 | **Goal**: Users can register, login, and logout

**Independent Test**: Register → Login → Dashboard access works; Logout clears session

**Dependencies**: Phase 2 complete

### Tasks

- [ ] T012 [US4] Create User model and database functions in `lib/db/users.ts`
- [ ] T013 [US4] Implement password hashing with bcryptjs in `lib/auth.ts`
- [ ] T014 [US4] Create session management (cookie-based) in `lib/auth.ts`
- [ ] T015 [US4] Build auth middleware for route protection in `middleware/auth.ts`
- [ ] T016 [US4] Create API endpoints: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout
- [ ] T017 [US4] Build login and register pages: `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`

---

## Phase 4: User Story 1 - Create and Share Short Links

**Priority**: P1 | **Goal**: Users can create short links with parameters

**Independent Test**: Create link → Get short URL → Visit redirect works

**Dependencies**: US4 complete (auth required)

### Tasks

- [ ] T018 [US1] Create ShortLink model and database functions in `lib/db/links.ts`
- [ ] T019 [US1] Implement short code generator (nanoid, 6-10 chars) in `lib/shortcode.ts`
- [ ] T020 [US1] Create LinkParameter model and database functions in `lib/db/parameters.ts`
- [ ] T021 [US1] Build API endpoints: POST /api/links, GET /api/links, GET /api/links/:code
- [ ] T022 [US1] Implement public redirect route at `app/[code]/page.tsx`
- [ ] T023 [US1] Build link creation page: `app/(dashboard)/links/create/page.tsx`
- [ ] T024 [US1] Build link list page: `app/(dashboard)/links/page.tsx`

---

## Phase 5: User Story 2 - Track Link Analytics

**Priority**: P1 | **Goal**: Users can view visit counts and unique user counts

**Independent Test**: Visit link multiple times → Analytics show correct counts

**Dependencies**: US1 complete

### Tasks

- [ ] T025 [US2] Implement visit tracking in redirect route (`app/[code]/page.tsx`)
- [ ] T026 [US2] Create analytics queries in `lib/db/analytics.ts` (total, unique, by params)
- [ ] T027 [US2] Build link details page with analytics: `app/(dashboard)/links/[code]/page.tsx`
- [ ] T028 [US2] Display stats: total visits, unique users, visits by params, daily chart

---

## Phase 6: User Story 3 - Generate QR Codes

**Priority**: P2 | **Goal**: Users can generate QR codes for short links

**Independent Test**: Generate QR → Scan with phone → Opens correct URL

**Dependencies**: US1 complete

### Tasks

- [ ] T029 [US3] Implement QR code generation in `lib/qrcode.ts` using qrcode package
- [ ] T030 [US3] Create QR code API endpoint: GET /api/links/:code/qr-code
- [ ] T031 [US3] Build QR code display component: `components/qr-code-display.tsx`

---

## Phase 7: User Story 5 - SEO Optimization

**Priority**: P2 | **Goal**: Site is discoverable by search engines

**Independent Test**: SEO tools detect proper meta tags and sitemap

**Dependencies**: None (can run anytime, uses public pages)

### Tasks

- [ ] T032 [US5] Configure global metadata in `app/layout.tsx` (title, description, OG tags)
- [ ] T033 [US5] Create sitemap generation at `app/sitemap.ts`
- [ ] T034 [US5] Add robots.txt at `public/robots.txt`
- [ ] T035 [US5] Ensure semantic HTML structure on all pages (header, main, footer)

---

## Phase 8: Polish & Cross-Cutting Concerns

**Goal**: Complete MVP with proper error handling, loading states, and accessibility

### Tasks

- [ ] T036 Add error handling UI (toast notifications) with shadcn/ui Toast
- [ ] T037 [P] Add loading states (skeletons) on data-fetching pages
- [ ] T038 Add accessibility improvements (ARIA labels, keyboard navigation)
- [ ] T039 Create `app/(dashboard)/layout.tsx` with navigation sidebar
- [ ] T040 Add link deletion functionality (DELETE /api/links/:code)

---

## MVP Delivery Order

For minimal MVP, implement in this order:

1. **Phase 1** - Setup (T001-T005)
2. **Phase 2** - Foundational (T006-T011)
3. **Phase 3** - US4 Auth (T012-T017) - Required for link creation
4. **Phase 4** - US1 Links (T018-T024) - Core feature
5. **Phase 5** - US2 Analytics (T025-T028) - Core feature
6. **Phase 6** - US3 QR Codes (T029-T031) - Nice to have
7. **Phase 7** - US5 SEO (T032-T035) - Discovery
8. **Phase 8** - Polish (T036-T040) - UX improvements

---

## Verification Checklist

After implementation, verify:

- [ ] User can register and login
- [ ] User can create short link without parameters
- [ ] User can create short link with parameters (up to 5)
- [ ] Public URL redirects to original URL
- [ ] Parameters are appended to redirect URL correctly
- [ ] Analytics show total visit count
- [ ] Analytics show unique user count (fingerprint-based)
- [ ] QR code generates and scans correctly
- [ ] SEO meta tags render on all pages
- [ ] Site passes accessibility check
