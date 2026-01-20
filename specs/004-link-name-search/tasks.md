# Tasks: Link Name and Search

**Input**: Design documents from `/specs/004-link-name-search/`
**Prerequisites**: plan.md (required), spec.md (required), data-model.md, quickstart.md

**Tests**: Not requested in feature specification

**Organization**: Tasks are grouped by user story to enable independent implementation and testing

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Optional - Infrastructure Ready)

**Purpose**: Feature uses existing infrastructure; minimal setup needed

This feature builds on existing Next.js + SQLite stack. No new infrastructure setup required.

---

## Phase 2: Database & Types (Foundational)

**Purpose**: Core changes required before any user story can be implemented

**CRITICAL**: Must complete before user story implementation begins

- [ ] T001 Add `name` column to `short_links` table in lib/db/index.ts (nullable TEXT, max 100 chars)
- [ ] T002 Update `ShortLink` interface in types/index.ts to include `name?: string | null`
- [ ] T003 [P] [US2] Import existing `LinkListItem` interface from @/types in app/(dashboard)/links/page.tsx
- [ ] T004 Update `createLink` function in lib/db/links.ts to accept optional `name` parameter
- [ ] T005 Update `getLinksByUserId` function in lib/db/links.ts to return `name` field

**Checkpoint**: Database schema and types updated - user story implementation can begin

---

## Phase 3: User Story 1 - Add Link Name (Priority: P1) MVP

**Goal**: Users can assign optional names to links during creation

**Independent Test**: Create a link with a name, verify name appears in the link list

### Implementation for User Story 1

- [ ] T006 [P] [US1] Add name validation to CreateLinkInput in types/index.ts (max 100 chars)
- [ ] T007 [US1] Add name input field to app/create/page.tsx (Label: "Link Name (optional)", maxLength 100)
- [ ] T008 [US1] Update POST /api/links in app/api/links/route.ts to accept and store `name` field
- [ ] T009 [US1] Update form submission in app/create/page.tsx to include `name` in request body
- [ ] T010 [US1] Add character counter/validation UI for name input in app/create/page.tsx

**Checkpoint**: User Story 1 complete - links can be created with optional names

---

## Phase 4: User Story 2 - Search Links (Priority: P2)

**Goal**: Users can search links by name, URL, or short code

**Independent Test**: Type in search box, verify links are filtered by name/URL/code

### Implementation for User Story 2

- [ ] T011 [P] [US2] Add search state in app/(dashboard)/links/page.tsx (query: string)
- [ ] T012 [US2] Create debounce hook or use existing pattern in app/(dashboard)/links/page.tsx (300ms debounce)
- [ ] T013 [US2] Add search input field to app/(dashboard)/links/page.tsx (placeholder: "Search links...")
- [ ] T014 [US2] Implement filter function in app/(dashboard)/links/page.tsx:
  - Match against `name` (if set)
  - Match against `original_url`
  - Match against `code`
  - Case-insensitive substring match
- [ ] T015 [US2] Show "No links found" empty state when search has no matches
- [ ] T016 [US2] Display link name prominently in link list card in app/(dashboard)/links/page.tsx (fallback to code if no name)

**Checkpoint**: User Story 2 complete - links can be searched and filtered

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that enhance both user stories

- [ ] T017 Update quickstart.md with name and search usage examples
- [ ] T018 Add TypeScript strict typing for search filter function
- [ ] T019 Test end-to-end flow: create link with name → verify in list → search for it

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 2 (Database & Types)**: Must complete first - BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 - No dependencies on other stories
- **Phase 4 (US2)**: Depends on Phase 2 - Can proceed in parallel with US1 (different files)
- **Phase 5 (Polish)**: Depends on US1 and US2 completion

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Phase 2 - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Phase 2 - Independent of US1 (different files)

### Within Each User Story

- Core implementation before UI integration
- Story complete before moving to polish phase

### Parallel Opportunities

- Phase 2 tasks T001-T005 can run sequentially (database depends on types)
- Phase 3 tasks T006-T010: T006 runs in parallel with T007, then T008, T009, T010
- Phase 4 tasks T011-T016: T011-T012 run first, then T013-T016 in sequence
- **US1 and US2 can proceed in parallel after Phase 2** (different files)

---

## Parallel Example

```bash
# After Phase 2 completes, both stories can proceed in parallel:
# Developer A: User Story 1 (T006-T010)
# Developer B: User Story 2 (T011-T016)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: Database & Types
2. Complete Phase 3: User Story 1
3. **STOP and VALIDATE**: Create link with name, verify it appears in list
4. Deploy/demo MVP

### Incremental Delivery

1. Complete Phase 2 → Foundation ready
2. Add US1 → Test independently → Deploy/Demo (MVP!)
3. Add US2 → Test independently → Deploy/Demo
4. Add Polish → Finalize

---

## Summary

| Metric | Value |
|--------|-------|
| Total Tasks | 19 |
| Phase 2 (Foundation) | 5 tasks |
| Phase 3 (US1 - Link Name) | 5 tasks |
| Phase 4 (US2 - Search) | 6 tasks |
| Phase 5 (Polish) | 3 tasks |
| Parallelizable Tasks | 3 ([P] marked) |
| Independent Stories | 2 (US1, US2 can run in parallel after Phase 2) |

**Suggested MVP**: Phase 2 + Phase 3 (5 + 5 = 10 tasks)
