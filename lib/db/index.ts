import Database from 'better-sqlite3';
import path from 'path';

let db: Database.Database | null = null;
let initialized = false;

export function getDb(): Database.Database {
  if (db) return db;

  const dbPath = process.env.DATABASE_URL || './data.db';
  db = new Database(dbPath);

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');

  return db;
}

export function initDb(): void {
  if (initialized) return;
  initialized = true;

  const database = getDb();

  // Migration: Add name column to existing short_links table
  const columnInfo = database.pragma('table_info(short_links)') as Array<{name: string}>;
  const hasNameColumn = columnInfo.some(col => col.name === 'name');
  if (!hasNameColumn) {
    database.exec('ALTER TABLE short_links ADD COLUMN name TEXT CHECK(length(name) <= 100)');
  }

  database.exec(`
    -- Users table for Google OAuth authentication
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      google_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS short_links (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      name TEXT CHECK(length(name) <= 100),
      user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_short_links_code ON short_links(code);
    CREATE INDEX IF NOT EXISTS idx_short_links_user_id ON short_links(user_id);

    CREATE TABLE IF NOT EXISTS link_parameters (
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

    CREATE TABLE IF NOT EXISTS link_visits (
      id TEXT PRIMARY KEY,
      link_id TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      params TEXT,
      referer TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (link_id) REFERENCES short_links(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_link_visits_link_id ON link_visits(link_id);
    CREATE INDEX IF NOT EXISTS idx_link_visits_fingerprint ON link_visits(fingerprint);
  `);
}
