import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { getLinkByCode, deleteLinkById } from '@/lib/db/links';
import { getLinkAnalytics } from '@/lib/db/analytics';
import { initDb } from '@/lib/db';

async function getAuthenticatedUserId(): Promise<number | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session.user.id as number;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  initDb();

  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const link = getLinkByCode(params.code);

    if (!link) {
      return NextResponse.json(
        { error: 'Link not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    // Check ownership
    if (link.user_id !== userId) {
      return NextResponse.json(
        { error: 'Not authorized to view this link', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const analytics = getLinkAnalytics(link.id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    return NextResponse.json({
      success: true,
      link: {
        id: link.id,
        code: link.code,
        original_url: link.original_url,
        short_url: `${appUrl}/${link.code}`,
        parameters: link.parameters,
        created_at: link.created_at,
        analytics,
      },
    });
  } catch (error) {
    console.error('Get link error:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  initDb();

  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const link = getLinkByCode(params.code);

    if (!link) {
      return NextResponse.json(
        { error: 'Link not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    // Check ownership
    if (link.user_id !== userId) {
      return NextResponse.json(
        { error: 'Not authorized to delete this link', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    deleteLinkById(link.id, userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete link error:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
