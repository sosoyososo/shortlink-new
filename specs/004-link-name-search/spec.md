# Feature Specification: Link Name and Search

**Feature ID**: 004-link-name-search
**Created**: 2026-01-20
**Status**: Draft

## Overview

Add optional custom names to short links for easier identification and add search functionality to the link list page.

## User Stories

### US1: Add Link Name
**As a** user with many links,
**I want to** assign a custom name to each link,
**So that** I can easily identify and organize my links.

**Acceptance Criteria:**
1. Link name field is optional
2. Link name is displayed in the link list
3. Link name can be set when creating a link
4. Link name supports spaces and special characters (max 100 chars)
5. Link name is unique per user (optional - to be determined)

### US2: Search Links
**As a** user with many links,
**I want to** search my links by name or URL,
**So that** I can quickly find the link I need.

**Acceptance Criteria:**
1. Search bar in link list page
2. Search matches against:
   - Link name (if set)
   - Short code
   - Original URL
3. Real-time search results as user types
4. Empty state shown when no matches found
5. Search is case-insensitive

## Requirements

### Functional Requirements

- **FR-LN-001**: System MUST allow users to set an optional name when creating a link
- **FR-LN-002**: System MUST store link name in the database (max 100 characters)
- **FR-LN-003**: System MUST display link name in the link list page
- **FR-SR-001**: System MUST provide search functionality in the link list page
- **FR-SR-002**: Search MUST filter by link name, original URL, and short code
- **FR-SR-003**: Search results MUST update in real-time (debounced)

### Non-Functional Requirements

- **NFR-001**: Search response time MUST be under 200ms for up to 1000 links
- **NFR-002**: Link name input MUST support UTF-8 characters

## Out of Scope

- Bulk operations on links
- Link folders/categories
- Advanced filtering (by date, visits, etc.)
- Link name editing (future enhancement)
- Server-side search pagination (client-side sufficient for <1000 links)

## Open Questions

1. Should link names be unique per user?
2. Should search be server-side or client-side for large datasets?
3. Should we add sorting options for the link list?
