# Tasks: Google OAuth Authentication

**Input**: Design documents from `/specs/003-google-oauth/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/
**Tests**: Not requested in spec - omitted

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and environment configuration

- [X] T001 Install next-auth dependency in package.json and run npm install
- [X] T002 [P] Update .env.local with NEXTAUTH_URL, NEXTAUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
- [X] T003 [P] Update lib/db/index.ts with new users table schema (google_id, email, name, avatar_url)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Update types/index.ts with User interface (id: number, google_id, email, name, avatar_url, created_at)
- [X] T005 [P] Create lib/db/users.ts with getUserByGoogleId, getUserByEmail, createUser, updateUser functions
- [X] T006 [P] Create lib/auth-options.ts with NextAuth configuration (GoogleProvider, callbacks for signIn, session, redirect)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Sign in with Google (Priority: P1) MVP

**Goal**: Users can authenticate using their Google account

**Independent Test**: Click "Sign in with Google" → complete OAuth flow → access authenticated dashboard

- [X] T007 [P] [US1] Create app/api/auth/[...nextauth]/route.ts with NextAuth handler exporting GET and POST
- [X] T008 [US1] Create components/auth-provider.tsx with SessionProvider wrapper component
- [X] T009 [US1] Update app/layout.tsx to wrap children with AuthProvider component
- [X] T010 [US1] Create app/login/page.tsx with "Sign in with Google" button using next-auth/react signIn

**Checkpoint**: User Story 1 complete - Google sign-in should work end-to-end

---

## Phase 4: User Story 2 - Session Persistence (Priority: P1)

**Goal**: Users remain logged in across browser sessions

**Independent Test**: Login → close browser → reopen → user remains authenticated

**Note**: Handled automatically by NextAuth JWT strategy configured in auth-options.ts - no additional tasks needed

**Checkpoint**: User Story 2 complete (JWT sessions enabled by default)

---

## Phase 5: User Story 3 - Sign Out (Priority: P1)

**Goal**: Users can sign out and terminate their session

**Independent Test**: Click "Sign out" → redirected to login → protected routes require re-authentication

**Note**: Handled automatically by NextAuth signOut functionality - no additional tasks needed

**Checkpoint**: User Story 3 complete (signOut enabled by default)

---

## Phase 6: User Story 4 - Protected Routes (Priority: P1)

**Goal**: Only authenticated users can access private features

**Independent Test**: Access /dashboard without login → redirect to login → access with session → view dashboard

- [X] T011 [US4] Create middleware.ts in project root with next-auth/middleware export and matcher config for /dashboard/:path* and /links/:path*

**Checkpoint**: User Story 4 complete - unauthenticated access blocked

---

## Phase 7: User Story 5 - User Profile Display (Priority: P2)

**Goal**: Users see their Google profile information (name, avatar) in the UI

**Independent Test**: Login → view dashboard → see profile picture and name

- [X] T012 [US5] Update app/dashboard/layout.tsx to display user session data (name, image) from useSession hook
- [X] T013 [US5] Add user menu component in components/user-menu.tsx with signOut functionality

**Checkpoint**: User Story 5 complete - profile information visible

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Cleanup and integration with existing codebase

- [X] T014 Remove deprecated auth code (lib/auth.ts, app/api/auth/login/, app/api/auth/register/, app/api/auth/logout/, app/api/auth/me/)
- [X] T015 Update existing short link features to use new session (lib/db/links.ts - update user_id reference to match new User id type)
- [X] T016 [P] Run npm run build to verify TypeScript compilation succeeds
- [X] T017 [P] Test full OAuth flow end-to-end following quickstart.md verification steps

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends On | Blocks |
|-------|------------|--------|
| Setup (1) | None | Foundational |
| Foundational (2) | Setup | All User Stories |
| US1 (3) | Foundational | US1 complete |
| US2 (4) | Foundational | Auto-complete (config) |
| US3 (5) | Foundational | Auto-complete (config) |
| US4 (6) | Foundational | US4 complete |
| US5 (7) | US1 | US5 complete |
| Polish (8) | All stories | - |

### User Story Dependencies

- **US1 Sign in with Google**: Depends on Foundational - No dependencies on other stories
- **US2 Session Persistence**: Depends on Foundational - Auto-handled by NextAuth JWT
- **US3 Sign Out**: Depends on Foundational - Auto-handled by NextAuth
- **US4 Protected Routes**: Depends on Foundational - Can proceed in parallel with US1, US2, US3
- **US5 Profile Display**: Depends on US1 (needs authenticated session)

### Within Each User Story

- Core infrastructure (types, db, auth-config) before feature implementation
- Route handlers before UI components
- Story complete before moving to dependent stories (US5 depends on US1)

---

## Parallel Opportunities

**Setup Phase (T001, T002, T003)**:
- T002 and T003 can run in parallel (different files)

**Foundational Phase (T004, T005, T006)**:
- T005 and T006 can run in parallel (users.ts and auth-options.ts independent)
- T004 (types) should complete before T005 and T006

**User Story 1 (T007, T008, T009, T010)**:
- T007 (route handler) independent
- T008 (provider) and T009 (layout update) can run in parallel
- T010 (login page) depends on T008 (needs AuthProvider)

**User Story 4 (T011)**:
- Independent task - can run anytime after Foundational

**User Story 5 (T012, T013)**:
- Can run in parallel (different files)

**Polish Phase (T014, T015, T016, T017)**:
- T016 and T017 can run in parallel (build and test)

---

## MVP Delivery Order

For minimal MVP with Google OAuth:

1. **Phase 1**: Setup (T001, T002, T003)
2. **Phase 2**: Foundational (T004, T005, T006)
3. **Phase 3**: US1 Sign in (T007, T008, T009, T010)
4. **Phase 6**: US4 Protected Routes (T011)
5. **Test**: Verify OAuth flow works end-to-end

Skip US2, US3 (auto-handled), US5 (P2 enhancement), Polish for MVP

---

## Total Task Count

| Category | Count |
|----------|-------|
| Setup | 3 |
| Foundational | 3 |
| User Story 1 | 4 |
| User Story 4 | 1 |
| User Story 5 | 2 |
| Polish | 4 |
| **Total** | **17** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- US2 and US3 require no additional code (NextAuth handles automatically)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
