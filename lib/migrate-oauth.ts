import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data.db');
const db = new Database(dbPath);

// Disable foreign key constraints during migration
db.pragma('foreign_keys = OFF');

console.log('Migrating database to Google OAuth schema...');

// Check current schema
const tableInfo = db.prepare('PRAGMA table_info(users)').all() as Array<{name: string}>;
const currentColumns = tableInfo.map(c => c.name);
console.log('Current columns:', currentColumns);

if (currentColumns.includes('google_id')) {
  console.log('Database already has google_id column. Migration not needed.');
  process.exit(0);
}

// Start fresh - drop old tables and recreate in correct order
console.log('Recreating tables with new schema...');

db.exec(`
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS short_links;
  DROP TABLE IF EXISTS link_parameters;
  DROP TABLE IF EXISTS link_visits;
`);

// Create new users table
db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    google_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
`);

// Create short_links table
db.exec(`
  CREATE TABLE short_links (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    user_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_short_links_code ON short_links(code);
  CREATE INDEX IF NOT EXISTS idx_short_links_user_id ON short_links(user_id);
`);

// Create link_parameters table
db.exec(`
  CREATE TABLE link_parameters (
    id TEXT PRIMARY KEY,
    link_id TEXT NOT NULL,
    name TEXT NOT NULL,
    value TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    FOREIGN KEY (link_id) REFERENCES short_links(id) ON DELETE CASCADE,
    UNIQUE(link_id, name),
    UNIQUE(link_id, sort_order),
    CHECK (sort_order >= 0 AND sort_order <= 4)
  );

  CREATE INDEX IF NOT EXISTS idx_link_parameters_link_id ON link_parameters(link_id);
`);

// Create link_visits table
db.exec(`
  CREATE TABLE link_visits (
    id TEXT PRIMARY KEY,
    link_id TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    params TEXT,
    referer TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (link_id) REFERENCES short_links(id)
  );

  CREATE INDEX IF NOT EXISTS idx_link_visits_link_id ON link_visits(link_id);
  CREATE INDEX IF NOT EXISTS idx_link_visits_fingerprint ON link_visits(fingerprint);
`);

console.log('Migration complete! Database has been reset with new schema.');
console.log('Note: All existing user data has been cleared.');
