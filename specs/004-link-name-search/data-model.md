# Data Model: Link Name and Search

## Entity: ShortLink (Extended)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | UUID |
| code | TEXT | UNIQUE, NOT NULL | Short code (e.g., "abc123") |
| original_url | TEXT | NOT NULL, MAX 2048 chars | Destination URL |
| name | TEXT | NULL, MAX 100 chars | Optional link name |
| user_id | INTEGER | NULL, FOREIGN KEY | Owner (NULL for anonymous) |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |

### Validation Rules
- `name`: Optional, max 100 characters, UTF-8 supported
- `code`: Alphanumeric, case-insensitive, 6-10 characters
- `original_url`: Valid URL format, max 2048 characters

### Relationships
- `user_id` → `users.id` (ON DELETE CASCADE)
- `id` → `link_parameters.link_id` (ON DELETE CASCADE)
- `id` → `link_visits.link_id` (ON DELETE CASCADE)

## API Response: Link List Item

```typescript
interface LinkListItem {
  id: string;
  code: string;
  original_url: string;
  name: string | null;  // NEW: optional link name
  created_at: string;
  total_visits: number;
  unique_users: number;
}
```

## API Request: Create Link (Extended)

```typescript
interface CreateLinkInput {
  original_url: string;
  name?: string;         // NEW: optional link name (max 100 chars)
  parameters?: Array<{
    name: string;
    value: string;
    sort_order: number;
  }>;
}
```

## Search Filtering (Client-Side)

The search functionality filters links by:
- `name` (case-insensitive substring match)
- `original_url` (case-insensitive substring match)
- `code` (case-insensitive exact or prefix match)

```typescript
interface SearchFilter {
  query: string;  // User input, trimmed
}

// Filter logic:
function filterLinks(links: LinkListItem[], query: string): LinkListItem[] {
  const q = query.toLowerCase();
  return links.filter(link =>
    link.name?.toLowerCase().includes(q) ||
    link.original_url.toLowerCase().includes(q) ||
    link.code.toLowerCase().includes(q)
  );
}
```
