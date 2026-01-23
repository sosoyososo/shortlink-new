import { NextRequest } from 'next/server';
import { getDb } from './index';
import type { RateLimitResult, RateLimitHeaders } from '@/types';

const RATE_LIMIT = 100;

/**
 * Get the current date as YYYY-MM-DD string
 */
export function getCurrentDateString(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get the next midnight as ISO date string for reset header
 */
export function getResetDate(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow.toISOString();
}

/**
 * Extract client IP from request headers
 * Handles X-Forwarded-For, X-Real-IP, and direct connection
 */
export function getClientIp(request: NextRequest): string {
  // Check X-Forwarded-For header (from proxy/load balancer)
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    // Take the first IP (original client)
    const ips = forwardedFor.split(',').map(ip => ip.trim());
    // Return the first public IP that's not private
    for (const ip of ips) {
      if (ip && !isPrivateIp(ip)) {
        return ip;
      }
    }
    // If all are private, return the first one
    return ips[0] || 'unknown';
  }

  // Check X-Real-IP header (from nginx, etc.)
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Fallback to remote address
  return request.ip || 'unknown';
}

/**
 * Check if an IP is a private/local IP
 */
function isPrivateIp(ip: string): boolean {
  // IPv4 private ranges
  const privateRanges = [
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^127\./,
    /^::1$/,
  ];

  return privateRanges.some(regex => regex.test(ip));
}

/**
 * Check and increment rate limit counter for anonymous users
 * Returns result indicating if request should be allowed
 */
export function checkAndIncrementRateLimit(ipAddress: string): RateLimitResult {
  const db = getDb();
  const date = getCurrentDateString();

  // Use INSERT ... ON CONFLICT for atomic increment (without RETURNING for compatibility)
  const stmt = db.prepare(`
    INSERT INTO anon_creation_tracking (ip_address, date, count)
    VALUES (?, ?, 1)
    ON CONFLICT(ip_address, date) DO UPDATE SET count = count + 1
  `);

  stmt.run(ipAddress, date);

  // Get current count after increment
  const countStmt = db.prepare(`
    SELECT count FROM anon_creation_tracking
    WHERE ip_address = ? AND date = ?
  `);

  const result = countStmt.get(ipAddress, date) as { count: number } | undefined;
  const currentCount = result?.count || 1;

  return {
    allowed: currentCount <= RATE_LIMIT,
    currentCount,
    limit: RATE_LIMIT,
    resetDate: getResetDate(),
  };
}

/**
 * Get rate limit headers for a successful request
 */
export function getRateLimitHeaders(result: RateLimitResult): RateLimitHeaders {
  const remaining = Math.max(0, result.limit - result.currentCount);
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(remaining),
    'X-RateLimit-Reset': result.resetDate,
  };
}

/**
 * Check rate limit without incrementing (for checking only)
 */
export function checkRateLimitOnly(ipAddress: string): RateLimitResult {
  const db = getDb();
  const date = getCurrentDateString();

  const stmt = db.prepare(`
    SELECT count FROM anon_creation_tracking
    WHERE ip_address = ? AND date = ?
  `);

  const result = stmt.get(ipAddress, date) as { count: number } | undefined;
  const currentCount = result?.count || 0;

  return {
    allowed: currentCount < RATE_LIMIT,
    currentCount,
    limit: RATE_LIMIT,
    resetDate: getResetDate(),
  };
}
