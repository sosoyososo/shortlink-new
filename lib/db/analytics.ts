import crypto from 'crypto';
import { getDb } from './index';
import type { LinkAnalytics } from '@/types';

export function recordVisit(
  linkId: string,
  fingerprint: string,
  params: string | null,
  referer: string | null
): void {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO link_visits (id, link_id, fingerprint, params, referer) VALUES (?, ?, ?, ?, ?)').run(id, linkId, fingerprint, params, referer);
}

export function getLinkAnalytics(linkId: string): LinkAnalytics {
  const db = getDb();

  const totalVisitsResult = db.prepare('SELECT COUNT(*) as count FROM link_visits WHERE link_id = ?').get(linkId) as { count: number };
  const totalVisits = totalVisitsResult.count;

  const uniqueUsersResult = db.prepare('SELECT COUNT(DISTINCT fingerprint) as count FROM link_visits WHERE link_id = ?').get(linkId) as { count: number };
  const uniqueUsers = uniqueUsersResult.count;

  const visitsByParamsResult = db.prepare<[string]>(
    `SELECT params, COUNT(*) as count FROM link_visits WHERE link_id = ? AND params IS NOT NULL GROUP BY params ORDER BY count DESC`
  ).all(linkId) as { params: string; count: number }[];

  const dailyStatsResult = db.prepare<[string]>(
    `SELECT DATE(created_at) as date, COUNT(*) as visits, COUNT(DISTINCT fingerprint) as unique_users FROM link_visits WHERE link_id = ? GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 30`
  ).all(linkId) as { date: string; visits: number; unique_users: number }[];

  return {
    total_visits: totalVisits,
    unique_users: uniqueUsers,
    visits_by_params: visitsByParamsResult.map(v => ({ params: v.params, count: v.count })),
    daily_stats: dailyStatsResult.map(d => ({ date: d.date, visits: d.visits, unique_users: d.unique_users })),
  };
}

export function getLinkStatsForList(linkId: string): { total_visits: number; unique_users: number } {
  const db = getDb();

  const totalVisitsResult = db.prepare('SELECT COUNT(*) as count FROM link_visits WHERE link_id = ?').get(linkId) as { count: number };
  const uniqueUsersResult = db.prepare('SELECT COUNT(DISTINCT fingerprint) as count FROM link_visits WHERE link_id = ?').get(linkId) as { count: number };

  return {
    total_visits: totalVisitsResult.count,
    unique_users: uniqueUsersResult.count,
  };
}
