import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { getLinksByUserId, createLink, addLinkParameters, isCodeAvailable } from '@/lib/db/links';
import { getLinkStatsForList } from '@/lib/db/analytics';
import { createLinkSchema } from '@/lib/validation';
import { generateShortCode } from '@/lib/shortcode';
import { initDb } from '@/lib/db';
import {
  checkAndIncrementRateLimit,
  getClientIp,
  getRateLimitHeaders,
} from '@/lib/db/rate-limit';

async function getAuthenticatedUserId(): Promise<number | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session.user.id as number;
}

export async function GET() {
  initDb();

  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const links = getLinksByUserId(userId);

    const linksWithStats = links.map(link => {
      const stats = getLinkStatsForList(link.id);
      return {
        id: link.id,
        code: link.code,
        original_url: link.original_url,
        name: link.name,
        created_at: link.created_at,
        total_visits: stats.total_visits,
        unique_users: stats.unique_users,
      };
    });

    return NextResponse.json({ success: true, links: linksWithStats });
  } catch (error) {
    console.error('Get links error:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  initDb();

  try {
    const userId = await getAuthenticatedUserId();
    const body = await request.json();
    const validated = createLinkSchema.parse(body);

    // Rate limiting for anonymous users only
    let rateLimitResult = null;
    if (!userId) {
      const clientIp = getClientIp(request);
      rateLimitResult = checkAndIncrementRateLimit(clientIp);

      if (!rateLimitResult.allowed) {
        return NextResponse.json(
          {
            error: 'Daily limit exceeded',
            message: 'You have reached the maximum of 100 anonymous links per day. Please log in to continue.',
            loginUrl: '/login',
            retryAfter: rateLimitResult.resetDate,
          },
          {
            status: 429,
            headers: {
              'Retry-After': rateLimitResult.resetDate,
            },
          }
        );
      }
    }

    // Generate unique short code
    let code = generateShortCode(6);
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      if (isCodeAvailable(code)) break;
      code = generateShortCode(6);
      attempts++;
    }

    if (attempts >= maxAttempts) {
      return NextResponse.json(
        { error: 'Could not generate unique code', code: 'GENERATION_FAILED' },
        { status: 500 }
      );
    }

    // Create link (user_id is NULL for anonymous users)
    const link = createLink(userId, validated.original_url, code, validated.name);

    // Add parameters if provided
    if (validated.parameters && validated.parameters.length > 0) {
      addLinkParameters(link.id, validated.parameters);
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Build response headers
    const headers: Record<string, string> = {};
    if (rateLimitResult) {
      const rateLimitHeaders = getRateLimitHeaders(rateLimitResult);
      Object.assign(headers, rateLimitHeaders);
    }

    return NextResponse.json({
      success: true,
      link: {
        id: link.id,
        code: link.code,
        short_url: `${appUrl}/${link.code}`,
        original_url: link.original_url,
        name: link.name,
        parameters: validated.parameters || [],
        created_at: link.created_at,
        is_anonymous: !userId,
      },
    }, { status: 201, headers });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input', code: 'VALIDATION_ERROR' },
        { status: 400 }
      );
    }
    console.error('Create link error:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
