# Quickstart: Link Name and Search Feature

## Overview

This feature adds:
1. **Optional link names** - Users can assign meaningful names to their links
2. **Search functionality** - Users can search links by name, URL, or short code

## Database Migration

The `name` column is automatically added on app startup via migration in `lib/db/index.ts`:

```sql
ALTER TABLE short_links ADD COLUMN name TEXT CHECK(length(name) <= 100);
```

## API Changes

### POST /api/links
**Request Body** (extended):
```json
{
  "original_url": "https://example.com/...",
  "name": "My Link Name",  // Optional, max 100 chars
  "parameters": [...]
}
```

### GET /api/links
**Response** (unchanged structure, `name` field added to each link):
```json
{
  "links": [
    {
      "id": "uuid",
      "code": "abc123",
      "original_url": "https://...",
      "name": "My Link Name",  // NEW
      "created_at": "2026-01-20T...",
      "total_visits": 10,
      "unique_users": 5
    }
  ]
}
```

## Frontend Changes

### Create Page (`app/create/page.tsx`)
- Add "Link Name (optional)" input field above URL
- Validation: max 100 characters

### Links List Page (`app/(dashboard)/links/page.tsx`)
- Add search input with debounce (300ms)
- Filter links by name, URL, or code in real-time
- Show "No links found" empty state when search has no matches
- Display link name prominently above short code

## Example Usage

```bash
# Create a link with name
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{
    "original_url": "https://example.com/very/long/url",
    "name": "My Important Link"
  }'

# Response
{
  "link": {
    "short_url": "http://localhost:3000/abc123",
    "original_url": "https://example.com/...",
    "name": "My Important Link",
    ...
  }
}

# List links (includes name)
curl http://localhost:3000/api/links

# Search links (client-side filtering)
# Search query matches against: name, original_url, code
```

## Testing Checklist

- [ ] Create link with name - verify name appears in list
- [ ] Create link without name - verify existing behavior works
- [ ] Search by link name - verify results filter correctly
- [ ] Search by URL - verify results filter correctly
- [ ] Search by code - verify results filter correctly
- [ ] Empty search state - verify "No links found" message
- [ ] Case insensitive search - verify "TEST" matches "test"
