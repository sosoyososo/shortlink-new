# Feature Specification: Anonymous Link Creation Rate Limiting

**Feature Branch**: `005-anon-link-limit`
**Created**: 2026-01-23
**Status**: Draft
**Input**: User description: "为匿名用户创建短链接添加每日100条的频率限制，超出限制后提示用户登录才能继续"

## User Scenarios & Testing

### User Story 1 - Daily Limit for Anonymous Users (Priority: P1)

As a visitor, I want to create up to 100 short links per day without logging in, so that I can share URLs casually while the system prevents abuse.

**Why this priority**: Core protection feature - prevents spam and resource abuse while maintaining convenience for legitimate users.

**Independent Test**: Can be tested by creating 100 anonymous links and verifying the 101st attempt is rejected with appropriate message.

**Acceptance Scenarios**:

1. **Given** a visitor has not created any links today, **When** they create a short link, **Then** the system allows the creation and counts it toward their daily limit.
2. **Given** a visitor has created 99 links today, **When** they create another link, **Then** the system allows the 100th link.
3. **Given** a visitor has created 100 links today, **When** they attempt to create another link, **Then** the system rejects the request with a rate limit message.
4. **Given** a visitor exceeds the daily limit, **When** they try to create a link, **Then** the system prompts them to log in to continue.

---

### User Story 2 - Daily Limit Resets (Priority: P1)

As a visitor, I want my daily link creation limit to reset each day, so that I can create new links again after the limit period ends.

**Why this priority**: Ensures legitimate users can continue using the service after the restriction period.

**Independent Test**: Can be tested by creating links at different times across day boundaries and verifying the count resets.

**Acceptance Scenarios**:

1. **Given** a visitor created 100 links on Monday, **When** it becomes Tuesday, **Then** the visitor can create links again (limit resets).
2. **Given** a visitor created 50 links early Monday, **When** it becomes Monday evening, **Then** the visitor can still create 50 more links.

---

### User Story 3 - Limit Based on IP Address (Priority: P1)

As a system administrator, I want rate limits to be tracked by IP address, so that each visitor has their own separate limit regardless of device or session.

**Why this priority**: IP-based tracking is the standard approach for anonymous rate limiting without requiring cookies or device fingerprinting.

**Independent Test**: Can be tested by simulating requests from different IP addresses and verifying each gets separate limits.

**Acceptance Scenarios**:

1. **Given** User A has reached their 100-link limit from IP 1.1.1.1, **When** User B creates links from IP 2.2.2.2, **Then** User B can create links normally.
2. **Given** the same visitor changes networks (IP changes), **When** they create links from new IP, **Then** they get a fresh daily limit.

---

### Edge Cases

- What happens when multiple users share the same IP (office, school, ISP)?
- How does the system handle IPv6 addresses?
- What happens if the system clock changes (DST, NTP sync)?
- How are concurrent requests handled when approaching the limit?
- What message do users see when rate limited?

## Requirements

### Functional Requirements

- **FR-001**: System MUST limit anonymous users to 100 short link creations per day per IP address.
- **FR-002**: System MUST count anonymous link creations within a calendar day (00:00 to 23:59 local server time).
- **FR-003**: System MUST reject the 101st anonymous link creation attempt within the same day.
- **FR-004**: System MUST return an error message directing users to log in when they exceed the daily limit. using a dedicated `anon_creation_tracking` table with columns: ip_address, date, count
- **FR-005**: System MUST reset daily counts at the beginning of each new day.

### Key Entities

- **DailyCreationCount**: Tracks the number of anonymous links created by an IP address per day.
  - `ip_address`: The visitor's IP address (string)
  - `date`: The calendar date (YYYY-MM-DD)
  - `count`: Number of links created (integer, default 0)

## Success Criteria

### Measurable Outcomes

- **SC-001**: Anonymous users can create up to 100 short links within any 24-hour period.
- **SC-002**: Users attempting to create the 101st link receive a clear message within 2 seconds.
- **SC-003**: Daily limits reset automatically without manual intervention.
- **SC-004**: Rate limiting does not impact authenticated users.
- **SC-005**: Legitimate users are not incorrectly blocked due to shared IP addresses (within reasonable limits).

## Assumptions

- IP address is a sufficient identifier for anonymous user tracking.
- Calendar day is defined by the server's timezone.
- No persistent storage of historical creation counts beyond current day is required.
- Rate limiting only applies to POST /api/links (link creation), not to link redirection.
- Shared IPs (corporate networks, schools) may experience earlier limits but this is acceptable for anonymous users.
