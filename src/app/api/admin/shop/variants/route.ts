import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');
  const productId = searchParams.get('productId');

  if (productId) {
    const { data, error } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', productId)
      .order('sort_order', { ascending: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ variants: data ?? [] });
  }

  if (!shopId) return NextResponse.json({ error: 'Missing shopId or productId' }, { status: 400 });
  return NextResponse.json({ variants: [] });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { product_id, variant_name, size, color, sku, price_override, sort_order } = body;

  if (!product_id || !variant_name) {
    return NextResponse.json({ error: 'product_id and variant_name are required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('product_variants')
    .insert({
      product_id,
      variant_name,
      size: size || null,
      color: color || null,
      sku: sku || null,
      price_override: price_override ? Number(price_override) : null,
      sort_order: sort_order ?? 0,
      active: true,
    })
    .select('id')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ variant: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const allowedFields = ['variant_name', 'size', 'color', 'sku', 'price_override', 'active', 'sort_order'];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  const { error } = await supabase.from('product_variants').update(safeUpdates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const { error } = await supabase.from('product_variants').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
