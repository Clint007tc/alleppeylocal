import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { token } = body as { token?: string };

  if (!token || typeof token !== 'string' || token.length > 64) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
  }

  const supabase = await createClient();

  // Atomic increment via database function — browser cannot directly update scan_count
  const { data, error } = await supabase.rpc('increment_qr_scan_count', { p_token: token });

  if (error) {
    console.error('QR scan increment error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }

  const row = data?.[0];

  if (!row) {
    return NextResponse.json({ error: 'QR not found' }, { status: 404 });
  }

  if (!row.active || row.revoked_at) {
    return NextResponse.json({ error: 'QR revoked', revoked: true }, { status: 410 });
  }

  return NextResponse.json({
    shopSlug: row.shop_slug,
    destinationUrl: row.destination_url,
  });
}
