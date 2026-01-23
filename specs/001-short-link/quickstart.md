# Quickstart Guide

## Prerequisites

- Node.js 18+
- npm or pnpm or bun
- SQLite (via better-sqlite3, no separate installation)

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/shortlink.git
cd shortlink

# Install dependencies
npm install

# Initialize shadcn/ui
npx shadcn@latest init

# Add required shadcn components
npx shadcn@latest add button input card dialog form table toast label avatar dropdown-menu
```

## Environment Setup

Create `.env.local`:

```env
# Database
DATABASE_URL=./data.db

# Auth
# Generate with: openssl rand -base64 32
AUTH_SECRET=your-secret-key-here

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Database Setup

```bash
# Initialize database (auto-runs on first request)
npm run db:init

# Or seed with test data
npm run db:seed
```

## Development

```bash
# Start development server
npm run dev

# Open http://localhost:3000
```

## Build for Production

```bash
# Build
npm run build

# Start production server
npm start
```

## Production Deployment (Server)

Server: `root@146.190.12.129` (PM2)

```bash
# 1. Sync files (from local)
rsync -avz --exclude='node_modules' --exclude='.next' /path/to/shortlink/ root@146.190.12.129:/root/shortlink/ --delete

# 2. SSH to server
ssh root@146.190.12.129

# 3. Install dependencies & build
cd /root/shortlink
npm install --no-audit --no-fund
npm run build

# 4. Restart PM2
pm2 restart shortlink

# 5. Verify
curl -s -o /dev/null -w '%{http_code}' http://localhost:3000  # should return 200

# Check logs
pm2 logs shortlink
```

### PM2 Commands
```bash
pm2 status              # Check status
pm2 logs shortlink      # View logs
pm2 restart shortlink   # Restart
pm2 monit               # Live monitor
```

## Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration
```

## Project Structure

```
shortlink/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login/register)
│   ├── (dashboard)/       # Protected dashboard
│   ├── api/               # API routes
│   └── [code]/            # Public redirect
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── lib/                   # Utilities
│   ├── auth.ts           # Auth logic
│   ├── db/               # Database
│   └── qrcode.ts         # QR generation
├── specs/                # Planning docs
└── tests/                # Test files
```

## Common Tasks

### Create a new shadcn component

```bash
npx shadcn@latest add button
```

### Add a new API endpoint

1. Create `app/api/resource/route.ts`
2. Export GET/POST/PUT/DELETE handlers
3. Use `NextResponse` for responses

### Add a new database table

1. Update `lib/db/index.ts` with schema
2. Create migrations if needed
3. Update `data-model.md` documentation

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **UI**: shadcn/ui + Radix primitives
- **Database**: SQLite + better-sqlite3
- **Auth**: Session cookies + bcryptjs
- **QR Codes**: qrcode npm package
- **Testing**: Jest + React Testing Library
