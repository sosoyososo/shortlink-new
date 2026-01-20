# Feature Specification: Google OAuth Authentication

**Feature Branch**: `003-google-oauth`
**Created**: 2026-01-20
**Status**: Draft
**Input**: User description: "Add Google OAuth authentication using NextAuth.js for user login"

## Clarifications

### Session 2026-01-20

- Q: User.id type → A: `id: number` (INTEGER AUTOINCREMENT) matching plan's Integer strategy
- Q: FR-009 error handling approach → A: Use NextAuth's default error handling with user-friendly messages

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in with Google (Priority: P1)

As a visitor, I want to sign in using my Google account, so that I can access the platform without creating a new password.

**Why this priority**: This is the primary authentication method - without it, users cannot access personalized features.

**Independent Test**: Can be fully tested by clicking "Sign in with Google" and successfully accessing the authenticated dashboard.

**Acceptance Scenarios**:

1. **Given** a visitor is on the login page, **When** they click "Sign in with Google", **Then** they are redirected to Google's OAuth consent screen.
2. **Given** a visitor has granted permission on Google, **When** they are redirected back, **Then** they are logged in and see their dashboard.
3. **Given** a new Google user signs in for the first time, **When** they complete OAuth flow, **Then** their account is automatically created with their Google email and name.

---

### User Story 2 - Session Persistence (Priority: P1)

As a logged-in user, I want to stay logged in across browser sessions, so that I don't need to sign in repeatedly.

**Why this priority**: Essential for user experience - constant re-authentication would frustrate users.

**Independent Test**: Can be tested by logging in, closing the browser, reopening, and verifying the user remains authenticated.

**Acceptance Scenarios**:

1. **Given** a user has successfully signed in, **When** they close and reopen the browser, **Then** they remain logged in.
2. **Given** a user is logged in, **When** they navigate to any protected page, **Then** they see their personalized content immediately.

---

### User Story 3 - Sign Out (Priority: P1)

As a logged-in user, I want to sign out of my account, so that I can switch accounts or use the device securely.

**Why this priority**: Basic security requirement - users must be able to end their session.

**Independent Test**: Can be tested by clicking "Sign out" and verifying redirect to login page with no access to protected resources.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they click "Sign out", **Then** their session is terminated and they are redirected to the login page.
2. **Given** a user has signed out, **When** they try to access a protected page, **Then** they are redirected to the login page.

---

### User Story 4 - Protected Routes (Priority: P1)

As a platform, I want to ensure only authenticated users can access private features, so that user data remains secure.

**Why this priority**: Security requirement - unauthorized access must be blocked.

**Independent Test**: Can be tested by attempting to access dashboard URLs without logging in and verifying redirect to login.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor, **When** they navigate to `/dashboard`, **Then** they are redirected to the login page.
2. **Given** an unauthenticated visitor, **When** they try to create a short link via API, **Then** they receive a 401 Unauthorized response.
3. **Given** an authenticated user, **When** they access their dashboard, **Then** they see only their own data.

---

### User Story 5 - User Profile Display (Priority: P2)

As a logged-in user, I want to see my name and profile picture, so that I know I'm using my own account.

**Why this priority**: Improves user experience by providing visual confirmation of identity.

**Independent Test**: Can be tested by logging in and verifying name/avatar appear in the UI.

**Acceptance Scenarios**:

1. **Given** a user has signed in with Google, **When** they view the dashboard, **Then** they see their Google profile picture and name.
2. **Given** a user's Google profile changes, **When** they next log in, **Then** their displayed information is updated.

---

### Edge Cases

- What happens when a user's Google account is deleted or deactivated?
- How does the system handle users who deny the OAuth permission request?
- What happens when Google's OAuth service is temporarily unavailable?
- How are email conflicts handled (e.g., user tries to login with Google but email already exists from another auth method)?
- What happens when session expires while user is actively using the app?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to authenticate using their Google account via OAuth 2.0.
- **FR-002**: System MUST create a user account automatically on first Google sign-in.
- **FR-003**: System MUST store Google user ID, email, name, and avatar URL for each authenticated user.
- **FR-004**: System MUST maintain authenticated sessions across browser sessions.
- **FR-005**: System MUST allow users to sign out and terminate their session.
- **FR-006**: System MUST redirect unauthenticated users to login when accessing protected routes.
- **FR-007**: System MUST return 401 Unauthorized for API requests without valid authentication.
- **FR-008**: System MUST display user's Google profile information (name, avatar) when logged in.
- **FR-009**: System MUST handle OAuth callback errors gracefully using NextAuth's default error handling with user-friendly messages.
- **FR-010**: System MUST protect against session fixation attacks.
- **FR-011**: System MUST invalidate sessions on sign-out.

### Key Entities

- **User**: Represents a registered user account. Contains Google ID (unique identifier), email, display name, avatar URL, and creation timestamp.
- **Session**: Represents an active authentication session. Contains session token, user reference, expiration time, and last activity timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete Google sign-in in under 30 seconds from clicking the button.
- **SC-002**: 95% of authentication attempts succeed without requiring user intervention.
- **SC-003**: Users remain authenticated for at least 7 days of inactivity.
- **SC-004**: Protected routes are inaccessible to unauthenticated users (100% block rate).
- **SC-005**: Sign-out completes within 2 seconds and fully clears the session.
- **SC-006**: Session-related errors are displayed with clear, actionable messages.

## Assumptions

- Google OAuth credentials (CLIENT_ID and CLIENT_SECRET) will be provided by the project owner.
- NextAuth.js v4 will be used as the authentication library.
- JWT-based session strategy will be used for stateless session management.
- Users will not have the option to link multiple authentication methods initially.
- Email verification from Google is trusted (no secondary email verification required).
- No rate limiting on OAuth endpoints for MVP (can be added later).
- Session token is stored in an encrypted cookie with appropriate security flags (HttpOnly, Secure, SameSite).
