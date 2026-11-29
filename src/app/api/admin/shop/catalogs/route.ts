import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

// GET /api/admin/shop/catalogs?shopId=xxx
export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const shopId = request.nextUrl.searchParams.get('shopId');
  if (!shopId) return NextResponse.json({ error: 'shopId required' }, { status: 400 });

  const { data: catalogs, error } = await supabase
    .from('shop_catalogs')
    .select('id, shop_id, name, slug, description, display_heading, cover_image_url, active, display_order, created_at, updated_at')
    .eq('shop_id', shopId)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Count products per catalog
  const catalogIds = (catalogs ?? []).map((c) => c.id);
  let productCounts: Record<string, number> = {};
  if (catalogIds.length > 0) {
    const { data: counts } = await supabase
      .from('shop_products')
      .select('catalog_id')
      .in('catalog_id', catalogIds);
    if (counts) {
      for (const row of counts) {
        if (row.catalog_id) {
          productCounts[row.catalog_id] = (productCounts[row.catalog_id] ?? 0) + 1;
        }
      }
    }
  }

  const result = (catalogs ?? []).map((c) => ({
    ...c,
    product_count: productCounts[c.id] ?? 0,
  }));

  return NextResponse.json({ catalogs: result });
}

// POST /api/admin/shop/catalogs
export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { shop_id, name, slug, description, display_heading, cover_image_url, active, display_order } = body;

  if (!shop_id || !name || !slug) {
    return NextResponse.json({ error: 'shop_id, name and slug are required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('shop_catalogs')
    .insert({
      shop_id,
      name,
      slug,
      description: description || null,
      display_heading: display_heading || null,
      cover_image_url: cover_image_url || null,
      active: active ?? false,
      display_order: display_order ?? 0,
    })
    .select('id, name, slug')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ catalog: data }, { status: 201 });
}

// PATCH /api/admin/shop/catalogs
export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  // If trying to delete (action: 'delete'), check for attached products first
  if (updates.action === 'delete') {
    const { count } = await supabase
      .from('shop_products')
      .select('id', { count: 'exact', head: true })
      .eq('catalog_id', id);

    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: `Cannot delete catalog: ${count} product(s) are attached. Reassign or remove products first.` },
        { status: 409 }
      );
    }

    const { error } = await supabase.from('shop_catalogs').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, deleted: true });
  }

  const allowedFields = ['name', 'slug', 'description', 'display_heading', 'cover_image_url', 'active', 'display_order'];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  const { error } = await supabase.from('shop_catalogs').update(safeUpdates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
