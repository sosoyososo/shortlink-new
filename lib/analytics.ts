import crypto from 'crypto';

export function identifyUser(ip: string, userAgent: string): string {
  const data = `${ip}:${userAgent}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function buildQueryString(params: Record<string, string>): string {
  const sortedEntries = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return sortedEntries ? `?${sortedEntries}` : '';
}

export function parseQueryParams(queryString: string): Record<string, string> {
  if (!queryString || queryString === '?') return {};

  const params = new URLSearchParams(queryString.startsWith('?') ? queryString.slice(1) : queryString);
  const result: Record<string, string> = {};

  params.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}
