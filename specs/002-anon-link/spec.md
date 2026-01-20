# Feature Specification: Anonymous Short Link Creation

**Feature Branch**: `002-anon-link`
**Created**: 2026-01-20
**Status**: Draft
**Input**: User description: "Allow anonymous (non-logged-in) users to create short links"

## User Scenarios & Testing

### User Story 1 - Anonymous Link Creation (Priority: P1)

As a visitor, I want to create short links without registering, so that I can quickly share URLs without an account.

**Why this priority**: Core convenience feature - removes friction for casual users.

**Independent Test**: Can be tested by creating a link without logging in and verifying the redirect works.

**Acceptance Scenarios**:

1. **Given** a visitor is not logged in, **When** they provide a long URL, **Then** the system generates a unique short link.
2. **Given** a visitor creates a link anonymously, **When** they visit the short URL, **Then** they are redirected to the original URL.
3. **Given** a visitor creates a link anonymously, **When** they create another link, **Then** they can continue without account.
4. **Given** a visitor creates a link anonymously, **When** they don't have an account, **Then** they cannot view analytics or manage links.

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow users to create short links without authentication.
- **FR-002**: Anonymous links MUST redirect correctly and track visits.
- **FR-003**: Anonymous links SHOULD be stored with a NULL user_id.
- **FR-004**: System MAY limit anonymous link creation rate (to be determined).
- **FR-005**: Anonymous links SHOULD not show in authenticated dashboard.

## Success Criteria

- **SC-001**: Visitors can create short links in under 10 seconds without registration.
- **SC-002**: Anonymous links function identically to authenticated links for visitors.
- **SC-003**: No authentication errors when creating links without login.

## Assumptions

- Anonymous links have no owner - cannot be deleted or edited.
- Anonymous links may have separate rate limiting in future.
- No analytics available for anonymous links (or limited).
