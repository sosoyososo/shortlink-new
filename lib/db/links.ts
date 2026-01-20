import crypto from 'crypto';
import { getDb } from './index';
import type { ShortLink, LinkParameter, LinkWithParams } from '@/types';

export function getLinkByCode(code: string): LinkWithParams | null {
  const db = getDb();
  const link = db.prepare('SELECT * FROM short_links WHERE code = ?').get(code) as ShortLink | undefined;
  if (!link) return null;

  const params = db.prepare('SELECT * FROM link_parameters WHERE link_id = ? ORDER BY sort_order').all(link.id) as LinkParameter[];
  return { ...link, parameters: params };
}

export function getLinkById(id: string): LinkWithParams | null {
  const db = getDb();
  const link = db.prepare('SELECT * FROM short_links WHERE id = ?').get(id) as ShortLink | undefined;
  if (!link) return null;

  const params = db.prepare('SELECT * FROM link_parameters WHERE link_id = ? ORDER BY sort_order').all(link.id) as LinkParameter[];
  return { ...link, parameters: params };
}

export function getLinksByUserId(userId: number): LinkWithParams[] {
  const db = getDb();
  const links = db.prepare('SELECT * FROM short_links WHERE user_id = ? ORDER BY created_at DESC').all(userId) as ShortLink[];

  return links.map(link => {
    const params = db.prepare('SELECT * FROM link_parameters WHERE link_id = ? ORDER BY sort_order').all(link.id) as LinkParameter[];
    return { ...link, parameters: params };
  });
}

export function createLink(userId: number | null, originalUrl: string, code: string, name?: string): ShortLink {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO short_links (id, code, original_url, name, user_id) VALUES (?, ?, ?, ?, ?)').run(id, code, originalUrl, name || null, userId);
  return { id, code, original_url: originalUrl, name: name || null, user_id: userId, created_at: new Date().toISOString() };
}

export function addLinkParameters(linkId: string, parameters: Array<{ name: string; value: string; sort_order: number }>): void {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO link_parameters (id, link_id, name, value, sort_order) VALUES (?, ?, ?, ?, ?)');

  for (const param of parameters) {
    const id = crypto.randomUUID();
    stmt.run(id, linkId, param.name, param.value, param.sort_order);
  }
}

export function deleteLinkById(id: string, userId: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM short_links WHERE id = ? AND user_id = ?').run(id, userId);
  return result.changes > 0;
}

export function isCodeAvailable(code: string): boolean {
  const db = getDb();
  const link = db.prepare('SELECT id FROM short_links WHERE code = ?').get(code);
  return !link;
}
