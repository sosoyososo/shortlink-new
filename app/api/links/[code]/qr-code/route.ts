import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { getLinkByCode } from '@/lib/db/links';
import { generateQRCodeBuffer } from '@/lib/qrcode';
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

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const shortUrl = `${appUrl}/${link.code}`;

    const buffer = await generateQRCodeBuffer(shortUrl);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    console.error('QR code error:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
