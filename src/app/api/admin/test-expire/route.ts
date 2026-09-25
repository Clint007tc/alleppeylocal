import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/test-expire
 *
 * Safe internal test procedure for expire_stale_holds().
 * Requires admin authentication — NOT callable anonymously.
 *
 * Body:
 *   { "dry_run": true }   → reports stale holds, makes NO changes
 *   { "dry_run": false }  → actually calls expire_stale_holds() and reports results
 *
 * This endpoint is for developer/admin verification only.
 * It does NOT weaken the production expiry endpoint.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // Require authenticated admin user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'unauthorized', message: 'Admin authentication required' }, { status: 401 });
  }
  const meta = user.app_metadata as Record<string, string> | undefined;
  if (meta?.role !== 'admin') {
    return NextResponse.json({ error: 'forbidden', message: 'Admin role required' }, { status: 403 });
  }

  let body: { dry_run?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    // Default to dry_run = true if no body
    body = { dry_run: true };
  }

  const dryRun = body.dry_run !== false; // Default to dry_run = true for safety

  const { data, error } = await supabase.rpc('admin_test_expire_holds', {
    p_dry_run: dryRun,
  });

  if (error) {
    console.error('[test-expire] RPC error:', error.message);
    return NextResponse.json(
      { error: 'server_error', message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ...data,
    endpoint: 'POST /api/admin/test-expire',
    note: dryRun
      ? 'DRY RUN — no bookings were modified. Pass { "dry_run": false } to actually expire stale holds.'
      : 'EXECUTED — expire_stale_holds() was called. Check expired_count for results.',
  }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
