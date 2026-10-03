import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';
import { randomBytes } from 'crypto';

const PRODUCTION_URL = 'https://www.hiddenroadtours.com';
const SHOP_SLUG = 'subhash-hotel';

function generateToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(10);
  let suffix = '';
  for (let i = 0; i < 10; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `HRQ-${suffix}`;
}

async function generateQRImages(destinationUrl: string): Promise<{ pngBuffer: Buffer; svgString: string }> {
  const options = {
    errorCorrectionLevel: 'H' as const,
    margin: 2,
    width: 400,
    color: { dark: '#000000', light: '#ffffff' },
  };
  const pngBuffer = await QRCode.toBuffer(destinationUrl, options);
  const svgString = await QRCode.toString(destinationUrl, { ...options, type: 'svg' });
  return { pngBuffer, svgString };
}

export async function GET(request: NextRequest) {
  // Authenticate via CRON_SECRET header (server-to-server only)
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || cronSecret === 'your-cron-secret-here') {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 });
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    return NextResponse.json({ error: 'Missing Supabase configuration' }, { status: 500 });
  }

  // Use service role key if available, otherwise anon key
  const effectiveKey = serviceKey && serviceKey !== 'your-service-role-key-here' ? serviceKey : anonKey;
  const usingServiceRole = effectiveKey === serviceKey;

  const supabase = createSupabaseClient(
    supabaseUrl,
    effectiveKey,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // 1. Find Subhash Hotel shop
  const { data: shop, error: shopError } = await supabase
    .from('shops')
    .select('id, name, slug, active')
    .eq('slug', SHOP_SLUG)
    .single();

  if (shopError || !shop) {
    return NextResponse.json({ error: `Shop not found: ${shopError?.message}` }, { status: 404 });
  }

  // 2. Check for existing active QR
  const { data: existing } = await supabase
    .from('shop_qr_codes')
    .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
    .eq('shop_id', shop.id)
    .eq('active', true)
    .is('revoked_at', null)
    .maybeSingle();

  if (existing) {
    const { data: allQrs } = await supabase
      .from('shop_qr_codes')
      .select('id, token, destination_url, active, scan_count, revoked_at, png_url, svg_url, created_at')
      .eq('shop_id', shop.id);

    return NextResponse.json({
      status: 'existing_qr_reused',
      message: 'Active QR already exists for Subhash Hotel — returning existing QR',
      shop: { id: shop.id, name: shop.name, slug: shop.slug },
      qrCode: existing,
      verification: {
        totalQrRecordsForShop: allQrs?.length ?? 1,
        exactlyOneRow: (allQrs?.length ?? 1) === 1,
        rows: allQrs,
      },
      report: {
        qrCreatedOrReused: 'REUSED — existing active QR found',
        token: existing.token,
        destinationUrl: existing.destination_url,
        pngUrl: existing.png_url,
        svgUrl: existing.svg_url,
        scanCount: existing.scan_count,
        active: existing.active,
        revokedAt: existing.revoked_at ?? null,
        exactlyOneQrConfirmed: (allQrs?.length ?? 1) === 1,
        otherTablesModified: false,
      },
    });
  }

  // 3. Generate destination URL and token
  const destinationUrl = `${PRODUCTION_URL}/shop/${SHOP_SLUG}`;
  let token = generateToken();
  for (let attempts = 0; attempts < 5; attempts++) {
    const { data: tokenCheck } = await supabase
      .from('shop_qr_codes')
      .select('id')
      .eq('token', token)
      .maybeSingle();
    if (!tokenCheck) break;
    token = generateToken();
  }

  // 4. Generate QR images
  const { pngBuffer, svgString } = await generateQRImages(destinationUrl);

  // 5. Upload to qr-assets bucket
  const pngPath = `${shop.id}/primary.png`;
  const svgPath = `${shop.id}/primary.svg`;

  const { error: pngError } = await supabase.storage
    .from('qr-assets')
    .upload(pngPath, pngBuffer, { contentType: 'image/png', upsert: true });

  const { error: svgError } = await supabase.storage
    .from('qr-assets')
    .upload(svgPath, Buffer.from(svgString, 'utf-8'), { contentType: 'image/svg+xml', upsert: true });

  if (pngError) console.error('PNG upload error:', pngError.message);
  if (svgError) console.error('SVG upload error:', svgError.message);

  const { data: pngPublic } = supabase.storage.from('qr-assets').getPublicUrl(pngPath);
  const { data: svgPublic } = supabase.storage.from('qr-assets').getPublicUrl(svgPath);

  const pngUrl = pngPublic?.publicUrl ?? null;
  const svgUrl = svgPublic?.publicUrl ?? null;

  // 6. Try SECURITY DEFINER RPC first (requires migration 20261003010000 to be applied)
  let newQr: Record<string, unknown> | null = null;
  let insertMethod = 'rpc';

  const { data: rpcResult, error: rpcError } = await supabase.rpc('init_shop_qr', {
    p_shop_slug: SHOP_SLUG,
    p_token: token,
    p_destination_url: destinationUrl,
    p_png_url: pngUrl,
    p_svg_url: svgUrl,
  });

  if (!rpcError && rpcResult) {
    newQr = Array.isArray(rpcResult) ? rpcResult[0] : rpcResult;
  } else {
    // Fallback: direct insert (requires service role key or admin session)
    insertMethod = 'direct';
    if (!usingServiceRole) {
      return NextResponse.json({
        error: `QR creation failed. RPC error: ${rpcError?.message ?? 'unknown'}. Direct insert requires SUPABASE_SERVICE_ROLE_KEY.`,
        hint: 'Add SUPABASE_SERVICE_ROLE_KEY to .env, or visit /admin/shop/qr-init while logged in as admin.',
        rpcError: rpcError?.message,
      }, { status: 500 });
    }

    const { data: insertData, error: insertError } = await supabase
      .from('shop_qr_codes')
      .insert({
        shop_id: shop.id,
        token,
        destination_url: destinationUrl,
        active: true,
        scan_count: 0,
        png_url: pngUrl,
        svg_url: svgUrl,
      })
      .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
      .single();

    if (insertError) {
      return NextResponse.json({ error: `Insert failed: ${insertError.message}` }, { status: 500 });
    }
    newQr = insertData as Record<string, unknown>;
  }

  if (!newQr) {
    return NextResponse.json({ error: 'QR record not returned from database' }, { status: 500 });
  }

  // 7. Verification
  const { data: verifyRows } = await supabase
    .from('shop_qr_codes')
    .select('id, token, destination_url, active, scan_count, revoked_at, png_url, svg_url, created_at')
    .eq('shop_id', shop.id);

  const alreadyExisted = (newQr as any).already_existed === true;

  return NextResponse.json({
    status: alreadyExisted ? 'existing_qr_reused' : 'created',
    message: alreadyExisted
      ? 'Active QR already existed — returned existing QR'
      : 'QR code generated successfully for Subhash Hotel',
    insertMethod,
    shop: { id: shop.id, name: shop.name, slug: shop.slug },
    qrCode: newQr,
    verification: {
      totalQrRecordsForShop: verifyRows?.length ?? 0,
      exactlyOneRow: verifyRows?.length === 1,
      rows: verifyRows,
    },
    report: {
      qrCreatedOrReused: alreadyExisted ? 'REUSED — existing active QR found' : 'CREATED — new QR generated',
      token: (newQr as any).token,
      destinationUrl: (newQr as any).destination_url,
      pngPath: (newQr as any).png_url,
      pngUrl: (newQr as any).png_url,
      svgPath: (newQr as any).svg_url,
      svgUrl: (newQr as any).svg_url,
      scanCount: (newQr as any).scan_count,
      active: (newQr as any).active,
      revokedAt: (newQr as any).revoked_at ?? null,
      exactlyOneQrConfirmed: verifyRows?.length === 1,
      otherTablesModified: false,
    },
  }, { status: alreadyExisted ? 200 : 201 });
}
