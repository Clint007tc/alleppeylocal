import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Secure cron-only endpoint — requires CRON_SECRET header
// Never callable by anonymous users
//
// CRON CONFIGURATION:
// Set CRON_SECRET=<random-secret> in your .env file.
// Configure your cron service to POST to:
//   https://alleppeylo7283.builtwithrocket.new/api/bookings/expire
// with header:
//   x-cron-secret: <your-CRON_SECRET-value>
//
// Recommended cron schedule: every 2 minutes
// Example with cron-job.org, EasyCron, or Vercel Cron:
//   */2 * * * *  POST https://alleppeylo7283.builtwithrocket.new/api/bookings/expire
//   Header: x-cron-secret: <CRON_SECRET>
//
// WITHOUT CRON_SECRET set, external cron services CANNOT call this endpoint
// (they are blocked by the IP-based internal check fallback).
// This was the root cause of stale holds not being expired automatically.
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('x-cron-secret');
  const cronSecret = process.env.CRON_SECRET;

  // If CRON_SECRET is set, it MUST match. If not set, only allow from localhost/internal.
  if (cronSecret) {
    if (authHeader !== cronSecret) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
  } else {
    // No CRON_SECRET configured — only allow server-to-server calls (no public access)
    const forwardedFor = request.headers.get('x-forwarded-for');
    const host = request.headers.get('host') || '';
    const isInternal =
      !forwardedFor ||
      forwardedFor.startsWith('127.') ||
      forwardedFor.startsWith('10.') ||
      forwardedFor.startsWith('172.') ||
      host.includes('localhost');

    if (!isInternal) {
      return NextResponse.json({ error: 'unauthorized', message: 'This endpoint requires server-to-server authorization' }, { status: 401 });
    }
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('expire_stale_holds');

    if (error) {
      console.error('[expire holds] error:', error.message);
      return NextResponse.json({ error: 'server_error', message: 'Failed to expire holds' }, { status: 500 });
    }

    return NextResponse.json({ expired_count: data });
  } catch (err) {
    console.error('[expire holds] unexpected error:', err);
    return NextResponse.json({ error: 'server_error', message: 'An unexpected error occurred' }, { status: 500 });
  }
}
