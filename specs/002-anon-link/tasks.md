# Implementation Tasks: Anonymous Short Link Creation

**Feature Branch**: `002-anon-link`
**Generated**: 2026-01-20
**Parent Feature**: 001-short-link

## Summary

- **Total Tasks**: 3
- **Goal**: Allow anonymous users to create short links without authentication

## Tasks

- [ ] T001 Modify POST /api/links to allow anonymous creation (remove requireAuth)
- [ ] T002 Create anonymous link creation page at app/create/page.tsx
- [ ] T003 Update public homepage to include link creation for visitors

## Implementation Details

### T001 - Modify API to Allow Anonymous Creation

**File**: `app/api/links/route.ts`

**Change**: Replace `requireAuth()` with optional auth check
- If user is authenticated: link belongs to user
- If user is anonymous: link has NULL user_id

### T002 - Create Anonymous Link Page

**File**: `app/create/page.tsx`

**Create**: New public page for anonymous link creation
- No authentication required
- Simple form: URL input + optional parameters
- Shows created short link with copy functionality

### T003 - Update Homepage

**File**: `app/page.tsx`

**Change**: Add link to create page for visitors
