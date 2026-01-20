import { getDb } from './index';
import type { User, CreateUserData, UpdateUserData } from '@/types';

export function getUserById(id: number): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
  return user ?? null;
}

export function getUserByGoogleId(googleId: string): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE google_id = ?').get(googleId) as User | undefined;
  return user ?? null;
}

export function getUserByEmail(email: string): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
  return user ?? null;
}

export function createUser(data: CreateUserData): User {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO users (google_id, email, name, avatar_url)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(data.googleId, data.email, data.name, data.avatarUrl || null);
  return {
    id: result.lastInsertRowid as number,
    google_id: data.googleId,
    email: data.email,
    name: data.name,
    avatar_url: data.avatarUrl,
    created_at: new Date().toISOString(),
  };
}

export function updateUser(googleId: string, data: UpdateUserData): boolean {
  const db = getDb();
  const setParts: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.email !== undefined) {
    setParts.push('email = ?');
    values.push(data.email);
  }

  if (data.name !== undefined) {
    setParts.push('name = ?');
    values.push(data.name);
  }

  if (data.avatarUrl !== undefined) {
    setParts.push('avatar_url = ?');
    values.push(data.avatarUrl);
  }

  if (setParts.length === 0) {
    return false;
  }

  values.push(googleId);

  const stmt = db.prepare(`
    UPDATE users
    SET ${setParts.join(', ')}
    WHERE google_id = ?
  `);

  const result = stmt.run(...values);
  return result.changes > 0;
}
