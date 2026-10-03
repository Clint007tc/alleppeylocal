// This endpoint has been removed as part of Step 5A cleanup.
// The redundant init-subhash route is no longer needed.
// The canonical QR generation endpoint is POST /api/admin/shop/qr
// which uses the authenticated admin session.

import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse?.json(
    {
      error: 'This endpoint has been removed.',
      canonical: 'Use POST /api/admin/shop/qr with an authenticated admin session.',
    },
    { status: 410 }
  );
}
