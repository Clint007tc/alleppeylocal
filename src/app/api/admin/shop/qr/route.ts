import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

function generateToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 12; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  if (!shopId) return NextResponse.json({ error: 'Missing shopId' }, { status: 400 });

  const { data, error } = await supabase
    .from('shop_qr_codes')
    .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ qrCodes: data ?? [] });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { shopId, shopSlug } = body;

  if (!shopId || !shopSlug) return NextResponse.json({ error: 'shopId and shopSlug are required' }, { status: 400 });

  const appUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alleppeylo7283.builtwithrocket.new';
  let token = generateToken();
  const destinationUrl = `${appUrl}/shop/${shopSlug}`;

  const { data, error } = await supabase
    .from('shop_qr_codes')
    .insert({
      shop_id: shopId,
      token,
      destination_url: destinationUrl,
      active: true,
      scan_count: 0,
    })
    .select('id, token, destination_url, active, created_at')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ qrCode: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, action } = body;

  if (!id || !action) return NextResponse.json({ error: 'Missing id or action' }, { status: 400 });

  if (action === 'revoke') {
    const { error } = await supabase
      .from('shop_qr_codes')
      .update({ active: false, revoked_at: new Date().toISOString() })
      .eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (action === 'regenerate') {
    // Revoke old, create new
    const { data: existing } = await supabase
      .from('shop_qr_codes')
      .select('shop_id, destination_url')
      .eq('id', id)
      .single();

    if (!existing) return NextResponse.json({ error: 'QR not found' }, { status: 404 });

    await supabase
      .from('shop_qr_codes')
      .update({ active: false, revoked_at: new Date().toISOString() })
      .eq('id', id);

    const newToken = generateToken();
    const { data: newQr, error: createError } = await supabase
      .from('shop_qr_codes')
      .insert({
        shop_id: existing.shop_id,
        token: newToken,
        destination_url: existing.destination_url,
        active: true,
        scan_count: 0,
      })
      .select('id, token, destination_url, active, created_at')
      .single();

    if (createError) return NextResponse.json({ error: createError.message }, { status: 500 });
    return NextResponse.json({ qrCode: newQr });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
