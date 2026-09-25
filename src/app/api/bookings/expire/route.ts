import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// This endpoint expires stale payment_pending holds.
// It should be called periodically (e.g., every minute via a cron job or Vercel cron).
// It can also be called client-side before fetching availability to ensure fresh counts.
export async function POST(request: NextRequest) {
  // Optional: verify a secret header to prevent abuse
  const authHeader = request.headers.get('x-cron-secret');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== cronSecret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc('expire_stale_holds');

    if (error) {
      console.error('[expire holds API] error:', error.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Failed to expire holds' },
        { status: 500 }
      );
    }

    return NextResponse.json({ expired_count: data });
  } catch (err) {
    console.error('[expire holds API] unexpected error:', err);
    return NextResponse.json(
      { error: 'server_error', message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
