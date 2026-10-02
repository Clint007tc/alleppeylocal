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
    const { data: product, error } = await supabase
      .from('shop_products')
      .select('*')
      .eq('id', productId)
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const { data: variants } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', productId)
      .order('sort_order', { ascending: true });

    return NextResponse.json({ product, variants: variants ?? [] });
  }

  if (!shopId) return NextResponse.json({ error: 'Missing shopId' }, { status: 400 });

  const { data: products, error } = await supabase
    .from('shop_products')
    .select('id, shop_id, name, slug, price, selling_price, currency, product_type, product_status, active, featured, mockup_url, sort_order, created_at')
    .eq('shop_id', shopId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: products ?? [] });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const {
    shop_id, name, slug, description, story_context, heritage_note,
    base_price, selling_price, currency, product_type, product_status,
    sku, featured, mockup_url, design_front_url, design_back_url,
    gallery_images, sort_order,
  } = body;

  if (!shop_id || !name) return NextResponse.json({ error: 'shop_id and name are required' }, { status: 400 });

  const { data, error } = await supabase
    .from('shop_products')
    .insert({
      shop_id, name,
      slug: slug || null,
      description: description || null,
      story_context: story_context || null,
      heritage_note: heritage_note || null,
      price: Number(base_price ?? selling_price ?? 0),
      base_price: Number(base_price ?? 0),
      selling_price: Number(selling_price ?? base_price ?? 0),
      currency: currency ?? 'INR',
      product_type: product_type ?? 'other',
      product_status: product_status ?? 'draft',
      sku: sku || null,
      featured: featured ?? false,
      active: product_status === 'active',
      mockup_url: mockup_url || null,
      design_front_url: design_front_url || null,
      design_back_url: design_back_url || null,
      gallery_images: gallery_images ?? [],
      sort_order: sort_order ?? 0,
    })
    .select('id')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const allowedFields = [
    'active', 'featured', 'price', 'base_price', 'selling_price', 'name', 'slug',
    'description', 'story_context', 'heritage_note', 'sort_order', 'product_status',
    'product_type', 'sku', 'mockup_url', 'design_front_url', 'design_back_url', 'gallery_images',
  ];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  // Sync active with product_status
  if ('product_status' in safeUpdates) {
    safeUpdates.active = safeUpdates.product_status === 'active';
  }

  const { error } = await supabase.from('shop_products').update(safeUpdates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
