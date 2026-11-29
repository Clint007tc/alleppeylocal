import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// This endpoint has been removed.
// It was a temporary development/troubleshooting tool.
// Migrations are confirmed applied. This route is no longer needed.
export async function POST() {
  return NextResponse?.json(
    { error: 'gone', message: 'This endpoint has been removed.' },
    { status: 410 }
  );
}
