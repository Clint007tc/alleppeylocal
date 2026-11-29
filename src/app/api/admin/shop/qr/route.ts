import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import QRCode from 'qrcode';
import { randomBytes } from 'crypto';

const PRODUCTION_URL = 'https://www.hiddenroadtours.com';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

function generateToken(): string {
  // Cryptographically secure token: HRQ-XXXXXXXXXX (10 uppercase alphanumeric chars)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0, 1 to avoid confusion
  const bytes = randomBytes(10);
  let suffix = '';
  for (let i = 0; i < 10; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `HRQ-${suffix}`;
}

async function generateQRImages(qrUrl: string): Promise<{ pngBuffer: Buffer; svgString: string }> {
  const options = {
    errorCorrectionLevel: 'H' as const,
    margin: 2,
    width: 400,
    color: { dark: '#000000', light: '#ffffff' },
  };

  const pngBuffer = await QRCode.toBuffer(qrUrl, options);
  const svgString = await QRCode.toString(qrUrl, { ...options, type: 'svg' });

  return { pngBuffer, svgString };
}

async function uploadQRImages(
  supabase: Awaited<ReturnType<typeof createClient>>,
  shopId: string,
  pngBuffer: Buffer,
  svgString: string
): Promise<{ pngUrl: string | null; svgUrl: string | null }> {
  const pngPath = `${shopId}/primary.png`;
  const svgPath = `${shopId}/primary.svg`;

  const { error: pngError } = await supabase.storage
    .from('qr-assets')
    .upload(pngPath, pngBuffer, { contentType: 'image/png', upsert: true });

  const { error: svgError } = await supabase.storage
    .from('qr-assets')
    .upload(svgPath, Buffer.from(svgString, 'utf-8'), { contentType: 'image/svg+xml', upsert: true });

  if (pngError || svgError) {
    console.error('QR upload errors:', pngError, svgError);
    return { pngUrl: null, svgUrl: null };
  }

  const { data: pngPublic } = supabase.storage.from('qr-assets').getPublicUrl(pngPath);
  const { data: svgPublic } = supabase.storage.from('qr-assets').getPublicUrl(svgPath);

  return {
    pngUrl: pngPublic?.publicUrl ?? null,
    svgUrl: svgPublic?.publicUrl ?? null,
  };
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  if (!shopId) return NextResponse.json({ error: 'Missing shopId' }, { status: 400 });

  const { data, error } = await supabase
    .from('shop_qr_codes')
    .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ qrCodes: data ?? [] });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { shopId, shopSlug, token: providedToken, destinationUrl: providedDestinationUrl } = body;

  if (!shopId || !shopSlug) return NextResponse.json({ error: 'shopId and shopSlug are required' }, { status: 400 });

  // Check if an active primary QR already exists — return it instead of creating a duplicate
  const { data: existing } = await supabase
    .from('shop_qr_codes')
    .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
    .eq('shop_id', shopId)
    .eq('active', true)
    .is('revoked_at', null)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ qrCode: existing, existed: true });
  }

  // Use provided token (from client) or generate a new one
  const destinationUrl = providedDestinationUrl ?? `${PRODUCTION_URL}/shop/${shopSlug}`;
  let token = providedToken ?? generateToken();

  if (!providedToken) {
    // Only do collision check if we generated the token ourselves
    let attempts = 0;
    while (attempts < 5) {
      const { data: tokenCheck } = await supabase
        .from('shop_qr_codes')
        .select('id')
        .eq('token', token)
        .maybeSingle();
      if (!tokenCheck) break;
      token = generateToken();
      attempts++;
    }
  }

  // QR image encodes the /qr/{token} redirect URL — preserves scan-count tracking
  const qrRedirectUrl = `${PRODUCTION_URL}/qr/${token}`;
  const { pngBuffer, svgString } = await generateQRImages(qrRedirectUrl);
  const { pngUrl, svgUrl } = await uploadQRImages(supabase, shopId, pngBuffer, svgString);

  const { data, error } = await supabase
    .from('shop_qr_codes')
    .insert({
      shop_id: shopId,
      token,
      destination_url: destinationUrl,
      active: true,
      scan_count: 0,
      png_url: pngUrl,
      svg_url: svgUrl,
    })
    .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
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

  if (action === 'regenerate-image') {
    // Regenerate PNG/SVG only — token and destination_url do NOT change
    const { data: existing } = await supabase
      .from('shop_qr_codes')
      .select('shop_id, destination_url, token')
      .eq('id', id)
      .single();

    if (!existing) return NextResponse.json({ error: 'QR not found' }, { status: 404 });

    // Re-encode the /qr/{token} redirect URL
    const qrRedirectUrl = `${PRODUCTION_URL}/qr/${existing.token}`;
    const { pngBuffer, svgString } = await generateQRImages(qrRedirectUrl);
    const { pngUrl, svgUrl } = await uploadQRImages(supabase, existing.shop_id, pngBuffer, svgString);

    const { data: updated, error: updateError } = await supabase
      .from('shop_qr_codes')
      .update({ png_url: pngUrl, svg_url: svgUrl })
      .eq('id', id)
      .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
      .single();

    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });
    return NextResponse.json({ qrCode: updated });
  }

  if (action === 'regenerate') {
    // Revoke old, create new (token changes)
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
    // New QR encodes the new /qr/{newToken} redirect URL
    const qrRedirectUrl = `${PRODUCTION_URL}/qr/${newToken}`;
    const { pngBuffer, svgString } = await generateQRImages(qrRedirectUrl);
    const { pngUrl, svgUrl } = await uploadQRImages(supabase, existing.shop_id, pngBuffer, svgString);

    const { data: newQr, error: createError } = await supabase
      .from('shop_qr_codes')
      .insert({
        shop_id: existing.shop_id,
        token: newToken,
        destination_url: existing.destination_url,
        active: true,
        scan_count: 0,
        png_url: pngUrl,
        svg_url: svgUrl,
      })
      .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
      .single();

    if (createError) return NextResponse.json({ error: createError.message }, { status: 500 });
    return NextResponse.json({ qrCode: newQr });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
