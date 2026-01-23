# Tasks: Anonymous Link Creation Rate Limiting

**Input**: Design documents from `/specs/005-anon-link-limit/`
**Prerequisites**: plan.md, spec.md, data-model.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Database & Types Setup

**Purpose**: Create database schema and TypeScript types needed for all user stories

- [x] T001 Add RateLimitResult and RateLimitHeaders interfaces to types/index.ts
- [x] T002 [P] Add anon_creation_tracking table schema to lib/db/index.ts

**Checkpoint**: Database schema and types ready - core implementation can begin

---

## Phase 2: Core Rate Limit Service (US1 - Daily Limit)

**Goal**: Implement rate limit check and increment logic that limits anonymous users to 100 links/day

**Independent Test**: Create 100 anonymous links, verify 101st returns 429 with login prompt

### Implementation

- [x] T003 [P] [US1] Create rate limit service in lib/db/rate-limit.ts with checkAndIncrement function
- [x] T004 [P] [US1] Implement getClientIp helper to extract IP from request headers (X-Forwarded-For, etc.)
- [x] T005 [US1] Integrate rate limit check into app/api/links/route.ts before link creation
- [x] T006 [US1] Add X-RateLimit-* headers to successful responses (Limit, Remaining, Reset)
- [x] T007 [US1] Return 429 response with error message and loginUrl when limit exceeded

**Checkpoint**: User Story 1 complete - anonymous users can create up to 100 links/day

---

## Phase 3: Daily Reset & IP Tracking (US2, US3)

**Goal**: Ensure limits reset each day and work correctly per IP address

**Independent Test**: Create links at day boundary, verify reset; create from different IPs, verify separate limits

### Implementation

- [x] T008 [P] [US2] Implement getCurrentDateString helper for date-based tracking (YYYY-MM-DD)
- [x] T009 [P] [US2] Add date comparison logic to rate limit check for automatic daily reset
- [x] T010 [US3] Verify getClientIp handles IPv4, IPv6, and X-Forwarded-For correctly
- [x] T011 [US3] Test that different IPs get independent rate limits (integration test via curl)

**Checkpoint**: User Stories 2 and 3 complete - limits reset daily and track per IP

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validation and documentation

- [x] T012 [P] Run manual test from quickstart.md to verify rate limiting works
- [x] T013 Verify authenticated users bypass rate limiting (no changes to logged-in flow)
- [x] T014 Test concurrent requests don't cause race conditions
- [x] T015 Validate error message includes loginUrl and Retry-After header

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - start immediately
- **Phase 2 (US1)**: Depends on Phase 1 completion
- **Phase 3 (US2, US3)**: Depends on Phase 2 completion (US1 must work first)
- **Phase 4 (Polish)**: Depends on Phases 2-3 completion

### User Story Dependencies

- **User Story 1**: Must complete first - foundation for all other stories
- **User Story 2**: Depends on US1 - builds on rate limit check
- **User Story 3**: Depends on US1 - builds on IP extraction logic

### Within Each Phase

- Type definitions before database schema
- Database schema before rate limit service
- Rate limit service before API integration
- Polish after all functional work complete

---

## Parallel Opportunities

- T001 and T002 can run in parallel (types and schema are independent)
- T003 and T004 can run in parallel (service and IP helper are independent)
- T008, T009, T010 can run in parallel (reset logic and IP handling are independent)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: US1 implementation
3. **STOP and VALIDATE**: Test creating 100 links, verify 101st is blocked
4. Deploy/demo MVP

### Full Feature

1. Complete all phases in order
2. Test each phase before moving to next
3. Final validation with quickstart.md tests

---

## Quick Validation Commands

```bash
# Test rate limiting
for i in {1..101}; do
  curl -s -X POST http://localhost:3000/api/links \
    -H "Content-Type: application/json" \
    -d "{\"original_url\":\"https://example.com/page$i\"}"
done

# Expected: First 100 succeed, 101st returns 429 with loginUrl

# Check headers
curl -i -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"original_url":"https://example.com"}' | grep -i "x-ratelimit"
```

---

## Status Summary

| Phase | Status | Tasks |
|-------|--------|-------|
| Phase 1: Setup | COMPLETE | T001, T002 |
| Phase 2: US1 | COMPLETE | T003-T007 |
| Phase 3: US2, US3 | COMPLETE | T008-T011 |
| Phase 4: Polish | COMPLETE | T012-T015 |

**Total: 15/15 tasks completed**
