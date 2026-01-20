import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getLinkByCode } from '@/lib/db/links';
import { recordVisit } from '@/lib/db/analytics';
import { identifyUser, buildQueryString } from '@/lib/analytics';
import { initDb } from '@/lib/db';

export function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  initDb();

  const code = params.code;

  // Skip if it's a static file prefix (these are handled by Next.js static file serving)
  // API routes and internal routes are handled separately
  if (code.startsWith('api') || code.startsWith('_') || code.includes('.')) {
    // Return 404 for these cases - they should be handled by other routes
    return new NextResponse('Not Found', { status: 404 });
  }

  const link = getLinkByCode(code);

  if (!link) {
    return new NextResponse('Link not found', { status: 404 });
  }

  // Get visitor info
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const referer = request.headers.get('referer') || null;

  // Create fingerprint and track visit
  const fingerprint = identifyUser(ip, userAgent);

  // Get query params from the request
  const queryObj: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    queryObj[key] = value;
  });

  // If configured parameters exist, merge them (configured params take precedence)
  const configuredParams: Record<string, string> = {};
  link.parameters.forEach(p => {
    configuredParams[p.name] = p.value;
  });

  // Merge: query params override configured params for same key
  const finalParams = { ...configuredParams, ...queryObj };
  const paramsString = Object.keys(finalParams).length > 0 ? JSON.stringify(finalParams) : null;

  // Record the visit
  recordVisit(link.id, fingerprint, paramsString, referer);

  // Build redirect URL with params
  let redirectUrl = link.original_url;
  const queryString = buildQueryString(finalParams);
  if (queryString) {
    redirectUrl += queryString;
  }

  return NextResponse.redirect(new URL(redirectUrl), 302);
}
