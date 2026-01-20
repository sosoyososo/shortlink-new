import crypto from 'crypto';
import { getDb } from './index';
import type { User } from '@/types';

export function getUserById(id: string): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
  return user ?? null;
}

export function getUserByEmail(email: string): User | null {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
  return user ?? null;
}

export function createUser(email: string, passwordHash: string): User {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(id, email, passwordHash);
  return { id, email, password_hash: passwordHash, created_at: new Date().toISOString() };
}
