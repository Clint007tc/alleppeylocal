import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');
  const catalogId = searchParams.get('catalogId');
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

  let query = supabase
    .from('shop_products')
    .select('id, shop_id, catalog_id, name, slug, price, selling_price, compare_at_price, currency, product_type, product_status, active, featured, mockup_url, sort_order, display_order, created_at')
    .eq('shop_id', shopId);

  if (catalogId) {
    query = query.eq('catalog_id', catalogId);
  }

  const { data: products, error } = await query
    .order('display_order', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Attach variant counts
  const productIds = (products ?? []).map((p) => p.id);
  let variantCounts: Record<string, number> = {};
  if (productIds.length > 0) {
    const { data: vcounts } = await supabase
      .from('product_variants')
      .select('product_id')
      .in('product_id', productIds)
      .eq('active', true);
    if (vcounts) {
      for (const row of vcounts) {
        variantCounts[row.product_id] = (variantCounts[row.product_id] ?? 0) + 1;
      }
    }
  }

  const result = (products ?? []).map((p) => ({
    ...p,
    variant_count: variantCounts[p.id] ?? 0,
  }));

  return NextResponse.json({ products: result });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const {
    shop_id, catalog_id, name, slug, description, story_context, heritage_note,
    price, compare_at_price, currency, product_type, product_status,
    sku, featured, mockup_url, design_front_url, design_back_url,
    gallery_images, display_order,
  } = body;

  if (!shop_id || !name) return NextResponse.json({ error: 'shop_id and name are required' }, { status: 400 });

  // Validate price
  const numPrice = Number(price ?? 0);
  if (numPrice < 0) return NextResponse.json({ error: 'Price cannot be negative' }, { status: 400 });

  const numCompareAt = compare_at_price ? Number(compare_at_price) : null;
  if (numCompareAt !== null && numCompareAt < 0) return NextResponse.json({ error: 'Compare-at price cannot be negative' }, { status: 400 });

  // Validate catalog belongs to same shop
  if (catalog_id) {
    const { data: cat } = await supabase
      .from('shop_catalogs')
      .select('shop_id')
      .eq('id', catalog_id)
      .single();
    if (!cat || cat.shop_id !== shop_id) {
      return NextResponse.json({ error: 'Catalog does not belong to this shop' }, { status: 400 });
    }
  }

  // Generate slug if not provided
  let finalSlug = slug ? slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') : generateSlug(name);

  // Ensure slug uniqueness within shop
  const { data: existing } = await supabase
    .from('shop_products')
    .select('id')
    .eq('shop_id', shop_id)
    .eq('slug', finalSlug)
    .limit(1);

  if (existing && existing.length > 0) {
    finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  }

  const { data, error } = await supabase
    .from('shop_products')
    .insert({
      shop_id,
      catalog_id: catalog_id || null,
      name,
      slug: finalSlug,
      description: description || null,
      story_context: story_context || null,
      heritage_note: heritage_note || null,
      price: numPrice,
      base_price: numPrice,
      selling_price: numPrice,
      compare_at_price: numCompareAt,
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
      display_order: display_order ?? 0,
      sort_order: display_order ?? 0,
    })
    .select('id, slug')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, action, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  // Duplicate product action
  if (action === 'duplicate') {
    const { data: original, error: fetchErr } = await supabase
      .from('shop_products')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !original) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const newSlug = `${original.slug ?? generateSlug(original.name)}-copy-${Date.now().toString(36)}`;

    const { data: newProduct, error: insertErr } = await supabase
      .from('shop_products')
      .insert({
        shop_id: original.shop_id,
        catalog_id: original.catalog_id,
        name: `${original.name} (Copy)`,
        slug: newSlug,
        description: original.description,
        story_context: original.story_context,
        heritage_note: original.heritage_note,
        price: original.price,
        base_price: original.base_price,
        selling_price: original.selling_price,
        compare_at_price: original.compare_at_price,
        currency: original.currency,
        product_type: original.product_type,
        product_status: 'draft',
        active: false,
        featured: original.featured,
        mockup_url: original.mockup_url,
        design_front_url: original.design_front_url,
        design_back_url: original.design_back_url,
        gallery_images: original.gallery_images ?? [],
        display_order: (original.display_order ?? 0) + 1,
        sort_order: (original.sort_order ?? 0) + 1,
      })
      .select('id, slug')
      .single();

    if (insertErr) return NextResponse.json({ error: insertErr.message }, { status: 500 });

    // Duplicate variants with new SKUs
    const { data: origVariants } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .order('sort_order', { ascending: true });

    if (origVariants && origVariants.length > 0 && newProduct) {
      const newVariants = origVariants.map((v) => ({
        product_id: newProduct.id,
        variant_name: v.variant_name,
        size: v.size,
        color: v.color,
        sku: v.sku ? `${v.sku}-COPY` : null,
        price_override: v.price_override,
        active: v.active,
        sort_order: v.sort_order,
      }));
      await supabase.from('product_variants').insert(newVariants);
    }

    return NextResponse.json({ product: newProduct }, { status: 201 });
  }

  // Validate price if being updated
  if ('price' in updates || 'selling_price' in updates) {
    const priceVal = Number(updates.price ?? updates.selling_price ?? 0);
    if (priceVal < 0) return NextResponse.json({ error: 'Price cannot be negative' }, { status: 400 });
  }
  if ('compare_at_price' in updates && updates.compare_at_price !== null) {
    if (Number(updates.compare_at_price) < 0) return NextResponse.json({ error: 'Compare-at price cannot be negative' }, { status: 400 });
  }

  // Validate catalog cross-shop
  if (updates.catalog_id) {
    const { data: prod } = await supabase.from('shop_products').select('shop_id').eq('id', id).single();
    if (prod) {
      const { data: cat } = await supabase.from('shop_catalogs').select('shop_id').eq('id', updates.catalog_id).single();
      if (!cat || cat.shop_id !== prod.shop_id) {
        return NextResponse.json({ error: 'Catalog does not belong to this shop' }, { status: 400 });
      }
    }
  }

  const allowedFields = [
    'active', 'featured', 'price', 'base_price', 'selling_price', 'compare_at_price',
    'name', 'slug', 'description', 'story_context', 'heritage_note',
    'display_order', 'sort_order', 'product_status', 'product_type', 'catalog_id',
    'sku', 'mockup_url', 'design_front_url', 'design_back_url', 'gallery_images',
  ];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  // Sync active with product_status
  if ('product_status' in safeUpdates) {
    safeUpdates.active = safeUpdates.product_status === 'active';
  }

  // Keep price/selling_price/base_price in sync when price is updated
  if ('price' in safeUpdates && !('selling_price' in safeUpdates)) {
    safeUpdates.selling_price = safeUpdates.price;
    safeUpdates.base_price = safeUpdates.price;
  }

  const { error } = await supabase.from('shop_products').update(safeUpdates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
