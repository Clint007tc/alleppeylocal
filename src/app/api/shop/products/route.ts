import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ids = searchParams.get('ids');
  const shopSlug = searchParams.get('shop');

  if (!ids || !shopSlug) {
    return NextResponse.json({ error: 'Missing ids or shop parameter' }, { status: 400 });
  }

  const idList = ids.split(',').filter(Boolean);
  if (!idList.length) {
    return NextResponse.json({ products: [] });
  }

  const supabase = await createClient();

  const { data: shop } = await supabase
    .from('shops')
    .select('id, name, slug')
    .eq('slug', shopSlug)
    .eq('active', true)
    .single();

  if (!shop) {
    return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
  }

  const { data: products, error } = await supabase
    .from('shop_products')
    .select('id, name, price, currency, category, shop_id')
    .in('id', idList)
    .eq('shop_id', shop.id)
    .eq('active', true);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const enriched = (products ?? []).map((p) => ({
    ...p,
    shop_name: shop.name,
    shop_slug: shop.slug,
  }));

  return NextResponse.json({ products: enriched });
}
