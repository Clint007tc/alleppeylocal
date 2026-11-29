import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

function generateSKU(productName: string, size: string, color: string): string {
  const namePart = productName
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase())
    .join('')
    .slice(0, 4);
  const colorPart = color.toUpperCase().slice(0, 3);
  const sizePart = size.toUpperCase();
  return `${namePart}-${colorPart}-${sizePart}`;
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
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

  // Validate price_override
  if (price_override !== null && price_override !== undefined && Number(price_override) < 0) {
    return NextResponse.json({ error: 'Variant price cannot be negative' }, { status: 400 });
  }

  // Generate SKU if not provided
  let finalSku = sku || null;
  if (!finalSku && size && color) {
    // Get product name for SKU generation
    const { data: product } = await supabase
      .from('shop_products')
      .select('name')
      .eq('id', product_id)
      .single();
    if (product) {
      finalSku = generateSKU(product.name, size, color);
    }
  }

  // Check SKU uniqueness
  if (finalSku) {
    const { data: existing } = await supabase
      .from('product_variants')
      .select('id')
      .eq('sku', finalSku)
      .limit(1);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: `SKU "${finalSku}" already exists. Please use a unique SKU.` }, { status: 409 });
    }
  }

  const { data, error } = await supabase
    .from('product_variants')
    .insert({
      product_id,
      variant_name,
      size: size || null,
      color: color || null,
      sku: finalSku,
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

  // Validate price_override
  if ('price_override' in updates && updates.price_override !== null) {
    if (Number(updates.price_override) < 0) {
      return NextResponse.json({ error: 'Variant price cannot be negative' }, { status: 400 });
    }
  }

  // Check SKU uniqueness if being updated
  if (updates.sku) {
    const { data: existing } = await supabase
      .from('product_variants')
      .select('id')
      .eq('sku', updates.sku)
      .neq('id', id)
      .limit(1);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: `SKU "${updates.sku}" already exists.` }, { status: 409 });
    }
  }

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
